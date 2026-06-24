import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('--- CollegeSphere Database Verification Script ---');
  let failures = 0;

  // 1. Verify Colleges
  try {
    const collegesCount = await prisma.college.count();
    console.log(`✓ Database has ${collegesCount} colleges seeded.`);
    if (collegesCount < 6) {
      console.error('❌ Expected at least 6 colleges.');
      failures++;
    }
  } catch (err) {
    console.error('❌ Failed to query colleges:', err);
    failures++;
  }

  // 2. Verify Courses
  try {
    const coursesCount = await prisma.course.count();
    console.log(`✓ Database has ${coursesCount} courses seeded.`);
    if (coursesCount < 10) {
      console.error('❌ Expected at least 10 courses.');
      failures++;
    }
  } catch (err) {
    console.error('❌ Failed to query courses:', err);
    failures++;
  }

  // 3. Verify Placements
  try {
    const placementsCount = await prisma.placementStats.count();
    console.log(`✓ Database has ${placementsCount} placement record sets.`);
    if (placementsCount < 6) {
      console.error('❌ Expected placement stats.');
      failures++;
    }
  } catch (err) {
    console.error('❌ Failed to query placements:', err);
    failures++;
  }

  // 4. Verify Cutoffs
  try {
    const cutoffsCount = await prisma.cutoff.count();
    console.log(`✓ Database has ${cutoffsCount} cutoff records seeded.`);
    if (cutoffsCount < 5) {
      console.error('❌ Expected cutoff records.');
      failures++;
    }
  } catch (err) {
    console.error('❌ Failed to query cutoffs:', err);
    failures++;
  }

  // 5. Verify Discussions
  try {
    const questionsCount = await prisma.question.count();
    const answersCount = await prisma.answer.count();
    console.log(`✓ Discussions have ${questionsCount} questions and ${answersCount} answers.`);
    if (questionsCount < 2 || answersCount < 2) {
      console.error('❌ Expected discussions data.');
      failures++;
    }
  } catch (err) {
    console.error('❌ Failed to query Q&As:', err);
    failures++;
  }

  // 6. Test Predictor Logic Mock
  try {
    const jeeCutoffs = await prisma.cutoff.findMany({
      where: { exam: 'JEE Main' },
      include: { college: true },
    });
    
    console.log('✓ Mocking Predictor logic for JEE rank = 200:');
    const userRank = 200;
    const matches = jeeCutoffs.filter(c => userRank <= c.rank);
    console.log(`  - Found ${matches.length} matches where userRank <= cutoffRank.`);
    matches.forEach(m => {
      console.log(`    * Eligible for: ${m.college.name} -> ${m.course} (Cutoff: ${m.rank})`);
    });
    if (matches.length === 0) {
      console.error('❌ Expected matching JEE colleges for rank 200.');
      failures++;
    }
  } catch (err) {
    console.error('❌ Predictor mock test failed:', err);
    failures++;
  }

  console.log('------------------------------------------------');
  if (failures === 0) {
    console.log('🎉 Database verification passed with 0 errors.');
    process.exit(0);
  } else {
    console.error(`❌ Verification failed with ${failures} errors.`);
    process.exit(1);
  }
}

runTests()
  .catch((e) => {
    console.error('Test execution crash:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
