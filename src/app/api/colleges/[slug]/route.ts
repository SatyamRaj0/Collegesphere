import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { verifyJWT } from '@/lib/auth';
import { cookies } from 'next/headers';

// GET college details
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const college = await prisma.college.findUnique({
      where: { slug },
      include: {
        courses: true,
        placements: {
          orderBy: { year: 'desc' },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
        cutoffs: true,
      },
    });

    if (!college) {
      return NextResponse.json({ error: 'College not found' }, { status: 404 });
    }

    return NextResponse.json({ college }, { status: 200 });
  } catch (error) {
    console.error('Error fetching college details:', error);
    return NextResponse.json(
      { error: 'Something went wrong fetching college details' },
      { status: 500 }
    );
  }
}

// POST submit review
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized. Please login.' }, { status: 401 });
    }

    const payload = await verifyJWT(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid or expired session. Please login.' }, { status: 401 });
    }

    const { rating, academicsRating, infrastructureRating, placementRating, socialLifeRating, comment } =
      await request.json();

    if (!rating || !comment) {
      return NextResponse.json({ error: 'Please provide a rating and comment' }, { status: 400 });
    }

    // Find the college
    const college = await prisma.college.findUnique({
      where: { slug },
    });

    if (!college) {
      return NextResponse.json({ error: 'College not found' }, { status: 404 });
    }

    // Check if user already reviewed
    const existingReview = await prisma.review.findFirst({
      where: {
        userId: payload.userId,
        collegeId: college.id,
      },
    });

    if (existingReview) {
      return NextResponse.json({ error: 'You have already reviewed this college' }, { status: 400 });
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        rating: parseFloat(rating),
        academicsRating: parseFloat(academicsRating || rating),
        infrastructureRating: parseFloat(infrastructureRating || rating),
        placementRating: parseFloat(placementRating || rating),
        socialLifeRating: parseFloat(socialLifeRating || rating),
        comment,
        userId: payload.userId,
        collegeId: college.id,
      },
    });

    // Recalculate college overall rating
    const allReviews = await prisma.review.findMany({
      where: { collegeId: college.id },
      select: { rating: true },
    });

    const averageRating =
      allReviews.reduce((acc, curr) => acc + curr.rating, 0) / allReviews.length;

    await prisma.college.update({
      where: { id: college.id },
      data: { rating: parseFloat(averageRating.toFixed(1)) },
    });

    return NextResponse.json({ message: 'Review submitted successfully', review }, { status: 201 });
  } catch (error) {
    console.error('Error submitting review:', error);
    return NextResponse.json(
      { error: 'Something went wrong submitting review' },
      { status: 500 }
    );
  }
}
