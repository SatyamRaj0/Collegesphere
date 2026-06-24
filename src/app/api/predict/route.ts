import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const exam = searchParams.get('exam');
    const rankStr = searchParams.get('rank');

    if (!exam || !rankStr) {
      return NextResponse.json({ error: 'Please provide exam name and rank/score' }, { status: 400 });
    }

    const userVal = parseFloat(rankStr);
    if (isNaN(userVal)) {
      return NextResponse.json({ error: 'Invalid rank/score value' }, { status: 400 });
    }

    // Fetch cutoffs matching the exam
    const cutoffs = await prisma.cutoff.findMany({
      where: {
        exam: { equals: exam, mode: 'insensitive' },
      },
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
    });

    const recommendations = cutoffs
      .map((cutoff) => {
        let chance = 0; // percentage chance (0 to 100)
        let status: 'Safe' | 'Good Match' | 'Reach' | 'Low Chance' = 'Low Chance';

        if (exam === 'JEE Main' || exam === 'NEET') {
          // Ranks: Lower is better. If cutoff is 500 and user rank is 400: user rank < cutoff rank. Safe!
          const cutoffRank = cutoff.rank;
          if (userVal <= cutoffRank * 0.8) {
            chance = 95;
            status = 'Safe';
          } else if (userVal <= cutoffRank) {
            chance = 80 + Math.floor(((cutoffRank - userVal) / (cutoffRank * 0.2)) * 15);
            status = 'Good Match';
          } else if (userVal <= cutoffRank * 1.2) {
            chance = 40 + Math.floor(((cutoffRank * 1.2 - userVal) / (cutoffRank * 0.2)) * 40);
            status = 'Reach';
          } else {
            chance = Math.max(5, Math.floor((cutoffRank / userVal) * 30));
            status = 'Low Chance';
          }
        } else if (exam === 'CAT') {
          // CAT is stored as percentile * 100. Let's say user inputs 99.2 (convert to 9920).
          // Higher is better. Cutoff is 9900 (99.0%). If user score is 9950: Safe!
          // Normal CAT percentile is 0-100.
          let userScore = userVal;
          if (userVal <= 100) {
            userScore = userVal * 100; // scale up to match database if they put e.g. 99.2
          }
          const cutoffPercentile = cutoff.rank;
          const diff = userScore - cutoffPercentile;

          if (diff >= 100) {
            chance = 98;
            status = 'Safe';
          } else if (diff >= 0) {
            chance = 80 + Math.floor((diff / 100) * 18);
            status = 'Good Match';
          } else if (diff >= -200) {
            chance = 45 + Math.floor(((diff + 200) / 200) * 35);
            status = 'Reach';
          } else {
            chance = Math.max(5, Math.floor((userScore / cutoffPercentile) * 20));
            status = 'Low Chance';
          }
        } else if (exam === 'SAT') {
          // SAT score out of 1600. Higher is better.
          const cutoffScore = cutoff.rank;
          const diff = userVal - cutoffScore;

          if (diff >= 80) {
            chance = 95;
            status = 'Safe';
          } else if (diff >= 0) {
            chance = 75 + Math.floor((diff / 80) * 20);
            status = 'Good Match';
          } else if (diff >= -100) {
            chance = 35 + Math.floor(((diff + 100) / 100) * 40);
            status = 'Reach';
          } else {
            chance = Math.max(5, Math.floor((userVal / cutoffScore) * 15));
            status = 'Low Chance';
          }
        }

        return {
          id: cutoff.id,
          college: cutoff.college,
          course: cutoff.course,
          cutoff: cutoff.rank,
          userValue: userVal,
          chance,
          status,
        };
      })
      .sort((a, b) => b.chance - a.chance);

    return NextResponse.json({ recommendations }, { status: 200 });
  } catch (error) {
    console.error('Predictor error:', error);
    return NextResponse.json({ error: 'Something went wrong with prediction' }, { status: 500 });
  }
}
