import { prisma } from '@/lib/prisma';
import { analyzeJob } from '@/lib/ai/job-analysis';
import { matchJobForUser } from '@/lib/ai/job-matching';

export class TaskQueue {
  async enqueueTask(taskType: string, payload: any): Promise<string> {
    const task = await prisma.backgroundTask.create({
      data: {
        taskType,
        status: 'PENDING',
        payload,
        progress: 0,
      },
    });

    // Fire async in background without blocking the caller
    this.processTask(task.id).catch((err) => {
      console.error(`Error processing background task ${task.id}:`, err);
    });

    return task.id;
  }

  async getTask(taskId: string) {
    return prisma.backgroundTask.findUnique({
      where: { id: taskId },
    });
  }

  private async processTask(taskId: string) {
    await prisma.backgroundTask.update({
      where: { id: taskId },
      data: { status: 'RUNNING' },
    });

    const task = await prisma.backgroundTask.findUnique({ where: { id: taskId } });
    if (!task) return;

    try {
      const payload = task.payload as any;

      if (task.taskType === 'BATCH_ANALYZE') {
        const { jobIds, userId } = payload;
        const total = jobIds.length;
        let processed = 0;

        for (const jId of jobIds) {
          await analyzeJob(jId, userId);
          await matchJobForUser(jId, userId);
          processed++;
          const progress = Math.round((processed / total) * 100);

          await prisma.backgroundTask.update({
            where: { id: taskId },
            data: { progress },
          });
        }

        await prisma.backgroundTask.update({
          where: { id: taskId },
          data: {
            status: 'COMPLETED',
            progress: 100,
            result: { processedTotal: total },
          },
        });
      } else if (task.taskType === 'IMPORT_JOBS') {
        const { jobs, filename, userId } = payload;
        const total = jobs.length;
        let imported = 0;
        let duplicates = 0;

        for (let i = 0; i < total; i++) {
          const j = jobs[i];
          const exists = await prisma.job.findUnique({ where: { id: String(j.id) } });
          if (exists) {
            duplicates++;
          } else {
            let parsedDate: Date | null = null;
            if (j.postedAt) {
              try { parsedDate = new Date(j.postedAt); } catch (_) {}
            }

            await prisma.job.create({
              data: {
                id: String(j.id),
                trackingId: j.trackingId || null,
                refId: j.refId || null,
                link: j.link || '',
                title: j.title || '',
                companyName: j.companyName || '',
                companyLinkedinUrl: j.companyLinkedinUrl || null,
                companyLogo: j.companyLogo || null,
                location: j.location || '',
                postedAt: parsedDate,
                benefits: j.benefits || [],
                descriptionHtml: j.descriptionHtml || '',
                descriptionText: j.descriptionText || '',
                applicantsCount: j.applicantsCount ? String(j.applicantsCount) : null,
                applyUrl: j.applyUrl || null,
                salary: j.salary || null,
                seniorityLevel: j.seniorityLevel || null,
                employmentType: j.employmentType || null,
                jobFunction: j.jobFunction || null,
                industries: j.industries || null,
                inputUrl: j.inputUrl || null,
                companyAddress: j.companyAddress || null,
                companyWebsite: j.companyWebsite || null,
                companySlogan: j.companySlogan || null,
                companyDescription: j.companyDescription || null,
                companyEmployeesCount: j.companyEmployeesCount ? parseInt(j.companyEmployeesCount, 10) : null,
                jobPosterName: j.jobPosterName || null,
                jobPosterTitle: j.jobPosterTitle || null,
                jobPosterPhoto: j.jobPosterPhoto || null,
                jobPosterProfileUrl: j.jobPosterProfileUrl || null,
                rawData: j,
              },
            });
            imported++;
          }

          if (i % 10 === 0 || i === total - 1) {
            const progress = Math.round(((i + 1) / total) * 100);
            await prisma.backgroundTask.update({
              where: { id: taskId },
              data: { progress },
            });
          }
        }

        // Record import history
        await prisma.jobImport.create({
          data: {
            userId: userId || null,
            filename: filename || 'import.json',
            totalJobs: total,
            importedJobs: imported,
            duplicateJobs: duplicates,
            status: 'COMPLETED',
          },
        });

        await prisma.backgroundTask.update({
          where: { id: taskId },
          data: {
            status: 'COMPLETED',
            progress: 100,
            result: { imported, duplicates, total },
          },
        });
      }
    } catch (err: any) {
      await prisma.backgroundTask.update({
        where: { id: taskId },
        data: {
          status: 'FAILED',
          error: err.message,
        },
      });
    }
  }
}

export const taskQueue = new TaskQueue();
