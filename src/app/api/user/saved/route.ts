import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { cookies } from 'next/headers';

// Helper to authenticate
async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  return await verifyJWT(token);
}

// GET user saved colleges and comparisons
export async function GET() {
  try {
    const payload = await getAuthUser();
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [savedColleges, savedComparisons] = await Promise.all([
      prisma.savedCollege.findMany({
        where: { userId: payload.userId },
        include: {
          college: {
            include: {
              placements: {
                orderBy: { year: 'desc' },
                take: 1,
              },
            },
          },
        },
      }),
      prisma.savedComparison.findMany({
        where: { userId: payload.userId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({ savedColleges, savedComparisons }, { status: 200 });
  } catch (error) {
    console.error('Error fetching user saves:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// POST save a college or comparison
export async function POST(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    if (action === 'save_college') {
      const { collegeId } = body;
      if (!collegeId) return NextResponse.json({ error: 'Missing collegeId' }, { status: 400 });

      const saved = await prisma.savedCollege.upsert({
        where: {
          userId_collegeId: {
            userId: payload.userId,
            collegeId,
          },
        },
        update: {},
        create: {
          userId: payload.userId,
          collegeId,
        },
      });

      return NextResponse.json({ message: 'College saved successfully', saved }, { status: 200 });
    }

    if (action === 'save_comparison') {
      const { name, collegeIds } = body;
      if (!name || !collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0) {
        return NextResponse.json({ error: 'Missing or invalid comparison details' }, { status: 400 });
      }

      const savedComp = await prisma.savedComparison.create({
        data: {
          userId: payload.userId,
          name,
          collegeIds,
        },
      });

      return NextResponse.json({ message: 'Comparison saved successfully', comparison: savedComp }, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error saving item:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

// DELETE unsave a college or delete comparison
export async function DELETE(request: Request) {
  try {
    const payload = await getAuthUser();
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'unsave_college') {
      const collegeId = searchParams.get('collegeId');
      if (!collegeId) return NextResponse.json({ error: 'Missing collegeId' }, { status: 400 });

      await prisma.savedCollege.delete({
        where: {
          userId_collegeId: {
            userId: payload.userId,
            collegeId,
          },
        },
      });

      return NextResponse.json({ message: 'College unsaved successfully' }, { status: 200 });
    }

    if (action === 'delete_comparison') {
      const comparisonId = searchParams.get('comparisonId');
      if (!comparisonId) return NextResponse.json({ error: 'Missing comparisonId' }, { status: 400 });

      await prisma.savedComparison.delete({
        where: {
          id: comparisonId,
          userId: payload.userId,
        },
      });

      return NextResponse.json({ message: 'Comparison deleted successfully' }, { status: 200 });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error deleting item:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
