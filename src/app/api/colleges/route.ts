import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse Query Params
    const search = searchParams.get('search') || '';
    const state = searchParams.get('state') || '';
    const type = searchParams.get('type') || '';
    const stream = searchParams.get('stream') || '';
    const minFees = parseInt(searchParams.get('minFees') || '0');
    const maxFees = parseInt(searchParams.get('maxFees') || '2000000');
    const minRating = parseFloat(searchParams.get('minRating') || '0');
    const sortBy = searchParams.get('sortBy') || 'rating'; // rating, fees, name
    const sortOrder = searchParams.get('sortOrder') || 'desc'; // desc, asc
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '6');
    const skip = (page - 1) * limit;

    // Build Prisma query condition
    const where: Prisma.CollegeWhereInput = {
      AND: [
        // Search condition
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
                { location: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
        // State filter
        state ? { state: { equals: state, mode: 'insensitive' } } : {},
        // Type filter (Public/Private)
        type ? { type: { equals: type, mode: 'insensitive' } } : {},
        // Rating filter
        minRating > 0 ? { rating: { gte: minRating } } : {},
        // Fees range filter
        { fees: { gte: minFees, lte: maxFees } },
        // Stream filter via child courses
        stream
          ? {
              courses: {
                some: {
                  stream: { equals: stream, mode: 'insensitive' },
                },
              },
            }
          : {},
      ],
    };

    // Sorting definition
    let orderBy: Prisma.CollegeOrderByWithRelationInput = {};
    if (sortBy === 'fees') {
      orderBy = { fees: sortOrder as Prisma.SortOrder };
    } else if (sortBy === 'name') {
      orderBy = { name: sortOrder as Prisma.SortOrder };
    } else {
      orderBy = { rating: sortOrder as Prisma.SortOrder };
    }

    // Query DB
    const [colleges, total] = await Promise.all([
      prisma.college.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          courses: {
            select: {
              name: true,
              degree: true,
              stream: true,
              annualFees: true,
            },
          },
          placements: {
            orderBy: { year: 'desc' },
            take: 1,
            select: {
              avgPackage: true,
              highestPackage: true,
            },
          },
          reviews: {
            select: {
              rating: true,
            },
          },
        },
      }),
      prisma.college.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        colleges,
        total,
        page,
        limit,
        totalPages,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching colleges:', error);
    return NextResponse.json(
      { error: 'Something went wrong fetching colleges' },
      { status: 500 }
    );
  }
}
