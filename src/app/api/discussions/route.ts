import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { cookies } from 'next/headers';

// GET list of questions
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag');
    const collegeId = searchParams.get('collegeId');

    const where: any = {};
    if (tag) {
      where.tags = { has: tag };
    }
    if (collegeId) {
      where.collegeId = collegeId;
    }

    const questions = await prisma.question.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
          },
        },
        college: {
          select: {
            name: true,
            slug: true,
          },
        },
        _count: {
          select: { answers: true },
        },
      },
    });

    return NextResponse.json({ questions }, { status: 200 });
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json({ error: 'Something went wrong fetching questions' }, { status: 500 });
  }
}

// POST ask a new question
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const payload = await verifyJWT(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid session. Please login.' }, { status: 401 });
    }

    const { title, content, tags, collegeId } = await request.json();

    if (!title || !content) {
      return NextResponse.json({ error: 'Please provide a title and content' }, { status: 400 });
    }

    const question = await prisma.question.create({
      data: {
        title,
        content,
        tags: Array.isArray(tags) ? tags : [],
        userId: payload.userId,
        collegeId: collegeId || null,
      },
      include: {
        user: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json({ message: 'Question posted successfully', question }, { status: 201 });
  } catch (error) {
    console.error('Error creating question:', error);
    return NextResponse.json({ error: 'Something went wrong creating question' }, { status: 500 });
  }
}
