import { NextRequest, NextResponse } from 'next/server';
import { taskQueue } from '@/lib/queue/task-queue';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const task = await taskQueue.getTask(id);

    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      task,
    });
  } catch (error: any) {
    console.error('Error fetching task status:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
