import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { cookies } from 'next/headers';

// GET answers for a question
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const [question, answers] = await Promise.all([
      prisma.question.findUnique({
        where: { id },
        include: {
          user: { select: { name: true } },
          college: { select: { name: true, slug: true } },
        },
      }),
      prisma.answer.findMany({
        where: { questionId: id },
        orderBy: { createdAt: 'asc' },
        include: {
          user: { select: { name: true } },
        },
      }),
    ]);

    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    return NextResponse.json({ question, answers }, { status: 200 });
  } catch (error) {
    console.error('Error fetching answers:', error);
    return NextResponse.json({ error: 'Something went wrong fetching answers' }, { status: 500 });
  }
}

// POST answer to a question
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const payload = await verifyJWT(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid session. Please login.' }, { status: 401 });
    }

    const { content } = await request.json();

    if (!content) {
      return NextResponse.json({ error: 'Please provide content for the answer' }, { status: 400 });
    }

    // Check if question exists
    const question = await prisma.question.findUnique({
      where: { id },
    });

    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    const answer = await prisma.answer.create({
      data: {
        content,
        userId: payload.userId,
        questionId: id,
      },
      include: {
        user: { select: { name: true } },
      },
    });

    return NextResponse.json({ message: 'Answer posted successfully', answer }, { status: 201 });
  } catch (error) {
    console.error('Error creating answer:', error);
    return NextResponse.json({ error: 'Something went wrong creating answer' }, { status: 500 });
  }
}
