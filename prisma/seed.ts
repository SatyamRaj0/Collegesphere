import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.answer.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.cutoff.deleteMany({});
  await prisma.placementStats.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.savedCollege.deleteMany({});
  await prisma.savedComparison.deleteMany({});
  await prisma.college.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash passwords
  const passwordHash = await bcrypt.hash('password123', 10);

  // Create Users
  const user1 = await prisma.user.create({
    data: {
      email: 'john.doe@example.com',
      name: 'John Doe',
      passwordHash,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'priya.sharma@example.com',
      name: 'Priya Sharma',
      passwordHash,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'rahul.verma@example.com',
      name: 'Rahul Verma',
      passwordHash,
    },
  });

  console.log('Users seeded.');

  // Create Colleges
  // 1. IIT Bombay
  const iitb = await prisma.college.create({
    data: {
      name: 'Indian Institute of Technology, Bombay (IITB)',
      slug: 'iit-bombay',
      description: 'Established in 1958, IIT Bombay is a premier public engineering institution located in Powai, Mumbai. It is globally recognized for its state-of-the-art research, exceptional academic curriculum, and outstanding placement record. The campus is spread over 550 acres and hosts vibrant technical and cultural festivals.',
      location: 'Mumbai, Maharashtra',
      state: 'Maharashtra',
      rating: 4.8,
      fees: 220000, // Annual fees
      type: 'Public',
      establishedYear: 1958,
      studentFacultyRatio: '10:1',
      coverImage: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1200',
      logoImage: 'https://upload.wikimedia.org/wikipedia/en/1/1d/IIT_Bombay_Logo.svg',
    },
  });

  // 2. BITS Pilani
  const bits = await prisma.college.create({
    data: {
      name: 'Birla Institute of Technology and Science, Pilani (BITS Pilani)',
      slug: 'bits-pilani',
      description: 'BITS Pilani is a prestigious private deemed university known for its flexible academic structure, including the "no attendance policy" and the "dual degree program." BITS Pilani boasts a highly successful alumni network and its practice school program provides students with direct industry experience.',
      location: 'Pilani, Rajasthan',
      state: 'Rajasthan',
      rating: 4.6,
      fees: 550000,
      type: 'Private',
      establishedYear: 1964,
      studentFacultyRatio: '12:1',
      coverImage: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1200',
      logoImage: 'https://upload.wikimedia.org/wikipedia/en/f/f4/Birla_Institute_of_Technology_and_Science%2C_Pilani_logo.svg',
    },
  });

  // 3. IIM Ahmedabad
  const iima = await prisma.college.create({
    data: {
      name: 'Indian Institute of Management, Ahmedabad (IIMA)',
      slug: 'iim-ahmedabad',
      description: 'IIM Ahmedabad is the gold standard for business education in India. Established in 1961, it consistently ranks as the top business school in the country. The iconic red-brick campus designed by Louis Kahn represents rigorous academics, case-method learning, and peerless leadership preparation.',
      location: 'Ahmedabad, Gujarat',
      state: 'Gujarat',
      rating: 4.9,
      fees: 1250000,
      type: 'Public',
      establishedYear: 1961,
      studentFacultyRatio: '8:1',
      coverImage: 'https://images.unsplash.com/photo-1607237138185-eedd996ece57?auto=format&fit=crop&q=80&w=1200',
      logoImage: 'https://upload.wikimedia.org/wikipedia/en/1/1c/IIM_Ahmedabad_Logo.svg',
    },
  });

  // 4. AIIMS Delhi
  const aiims = await prisma.college.create({
    data: {
      name: 'All India Institute of Medical Sciences, Delhi (AIIMS Delhi)',
      slug: 'aiims-delhi',
      description: 'AIIMS Delhi is the premier medical school and public hospital in India. Established in 1956, it is known for providing world-class, heavily subsidized medical treatment alongside top-tier medical education. Admission is exceptionally competitive, taking only the topmost ranks in the NEET exam.',
      location: 'New Delhi, Delhi',
      state: 'Delhi',
      rating: 4.7,
      fees: 1628, // Almost free
      type: 'Public',
      establishedYear: 1956,
      studentFacultyRatio: '6:1',
      coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1200',
      logoImage: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/All_India_Institute_of_Medical_Sciences_Delhi_logo.png',
    },
  });

  // 5. SRCC Delhi
  const srcc = await prisma.college.create({
    data: {
      name: 'Shri Ram College of Commerce, Delhi (SRCC)',
      slug: 'srcc-delhi',
      description: 'SRCC is the premier institution for commerce and economics education in India under the University of Delhi. Founded in 1926, SRCC has produced prominent leaders in business, economics, and politics. It is renowned for its high cutoffs and top-notch campus placements.',
      location: 'New Delhi, Delhi',
      state: 'Delhi',
      rating: 4.5,
      fees: 30000,
      type: 'Public',
      establishedYear: 1926,
      studentFacultyRatio: '15:1',
      coverImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=1200',
      logoImage: 'https://upload.wikimedia.org/wikipedia/en/4/4b/Shri_Ram_College_of_Commerce_logo.png',
    },
  });

  // 6. NID Ahmedabad
  const nid = await prisma.college.create({
    data: {
      name: 'National Institute of Design, Ahmedabad (NID)',
      slug: 'nid-ahmedabad',
      description: 'NID Ahmedabad is internationally acclaimed as one of the finest design schools in Asia. Established in 1961, it operates under the Ministry of Commerce and Industry. NID offers specialized programs in Industrial Design, Communication Design, and Textile/Apparel Design with a strong focus on hands-on studio work.',
      location: 'Ahmedabad, Gujarat',
      state: 'Gujarat',
      rating: 4.4,
      fees: 380000,
      type: 'Public',
      establishedYear: 1961,
      studentFacultyRatio: '10:1',
      coverImage: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&q=80&w=1200',
      logoImage: 'https://upload.wikimedia.org/wikipedia/en/7/7b/National_Institute_of_Design_Logo.png',
    },
  });

  console.log('Colleges seeded.');

  // Create Courses
  const coursesData = [
    // IIT Bombay
    { collegeId: iitb.id, name: 'B.Tech Computer Science & Engineering', degree: 'B.Tech', stream: 'Engineering', duration: '4 Years', annualFees: 220000 },
    { collegeId: iitb.id, name: 'B.Tech Electrical Engineering', degree: 'B.Tech', stream: 'Engineering', duration: '4 Years', annualFees: 220000 },
    { collegeId: iitb.id, name: 'B.Tech Mechanical Engineering', degree: 'B.Tech', stream: 'Engineering', duration: '4 Years', annualFees: 220000 },
    { collegeId: iitb.id, name: 'M.Tech Microelectronics', degree: 'M.Tech', stream: 'Engineering', duration: '2 Years', annualFees: 120000 },

    // BITS Pilani
    { collegeId: bits.id, name: 'B.E. Computer Science', degree: 'B.E.', stream: 'Engineering', duration: '4 Years', annualFees: 550000 },
    { collegeId: bits.id, name: 'B.E. Electronics & Communication', degree: 'B.E.', stream: 'Engineering', duration: '4 Years', annualFees: 550000 },
    { collegeId: bits.id, name: 'M.Sc. Economics (Dual Degree)', degree: 'M.Sc.', stream: 'Science', duration: '5 Years', annualFees: 520000 },

    // IIM Ahmedabad
    { collegeId: iima.id, name: 'PGP in Management (Equivalent to MBA)', degree: 'MBA', stream: 'Management', duration: '2 Years', annualFees: 1250000 },
    { collegeId: iima.id, name: 'PGP-FABM (Food & Agri-Business)', degree: 'MBA', stream: 'Management', duration: '2 Years', annualFees: 1100000 },

    // AIIMS Delhi
    { collegeId: aiims.id, name: 'MBBS (Bachelor of Medicine & Bachelor of Surgery)', degree: 'MBBS', stream: 'Medical', duration: '5.5 Years', annualFees: 1628 },
    { collegeId: aiims.id, name: 'B.Sc. Nursing', degree: 'B.Sc.', stream: 'Medical', duration: '4 Years', annualFees: 1000 },

    // SRCC Delhi
    { collegeId: srcc.id, name: 'B.Com (Hons)', degree: 'B.Com', stream: 'Commerce', duration: '3 Years', annualFees: 30000 },
    { collegeId: srcc.id, name: 'B.A. (Hons) Economics', degree: 'B.A.', stream: 'Commerce', duration: '3 Years', annualFees: 30000 },

    // NID Ahmedabad
    { collegeId: nid.id, name: 'B.Des in Product Design', degree: 'B.Des', stream: 'Design', duration: '4 Years', annualFees: 380000 },
    { collegeId: nid.id, name: 'B.Des in Graphic Design', degree: 'B.Des', stream: 'Design', duration: '4 Years', annualFees: 380000 },
    { collegeId: nid.id, name: 'M.Des in Animation Film Design', degree: 'M.Des', stream: 'Design', duration: '2.5 Years', annualFees: 410000 },
  ];

  for (const course of coursesData) {
    await prisma.course.create({ data: course });
  }

  console.log('Courses seeded.');

  // Create Placements
  const placementData = [
    { collegeId: iitb.id, year: 2025, avgPackage: 23.5, highestPackage: 168.0, placementRate: 93.4, topRecruiters: ['Google', 'Microsoft', 'Qualcomm', 'Rubrik', 'TATA'] },
    { collegeId: iitb.id, year: 2024, avgPackage: 21.8, highestPackage: 150.0, placementRate: 91.2, topRecruiters: ['Apple', 'Microsoft', 'Uber', 'Samsung'] },

    { collegeId: bits.id, year: 2025, avgPackage: 19.2, highestPackage: 60.0, placementRate: 92.0, topRecruiters: ['Amazon', 'Cisco', 'Goldman Sachs', 'Intel', 'JP Morgan'] },
    
    { collegeId: iima.id, year: 2025, avgPackage: 34.5, highestPackage: 115.0, placementRate: 100.0, topRecruiters: ['McKinsey & Co', 'Boston Consulting Group', 'Bain & Co', 'Goldman Sachs', 'Morgan Stanley'] },
    
    { collegeId: aiims.id, year: 2025, avgPackage: 18.0, highestPackage: 35.0, placementRate: 98.0, topRecruiters: ['AIIMS Hospital', 'Apollo Hospitals', 'Max Healthcare', 'Fortis'] },

    { collegeId: srcc.id, year: 2025, avgPackage: 10.15, highestPackage: 35.0, placementRate: 94.0, topRecruiters: ['Deloitte', 'EY', 'KPMG', 'PwC', 'McKinsey', 'De Shaw'] },

    { collegeId: nid.id, year: 2025, avgPackage: 8.5, highestPackage: 22.0, placementRate: 88.0, topRecruiters: ['Tata Motors', 'Samsung Design', 'Adobe', 'Microsoft India', 'Infosys'] },
  ];

  for (const placement of placementData) {
    await prisma.placementStats.create({ data: placement });
  }

  console.log('Placements seeded.');

  // Create Cutoffs for Predictor
  // Rank ranges: JEE Main (Engineering), NEET (Medical), CAT (Management - percentile/100 scale), SAT (International/BITS - score out of 1600)
  const cutoffData = [
    // IIT Bombay
    { collegeId: iitb.id, exam: 'JEE Main', rank: 67, course: 'B.Tech Computer Science & Engineering' },
    { collegeId: iitb.id, exam: 'JEE Main', rank: 290, course: 'B.Tech Electrical Engineering' },
    { collegeId: iitb.id, exam: 'JEE Main', rank: 1100, course: 'B.Tech Mechanical Engineering' },

    // BITS Pilani
    { collegeId: bits.id, exam: 'JEE Main', rank: 1800, course: 'B.E. Computer Science' },
    { collegeId: bits.id, exam: 'JEE Main', rank: 3500, course: 'B.E. Electronics & Communication' },
    { collegeId: bits.id, exam: 'SAT', rank: 1470, course: 'B.E. Computer Science' },
    { collegeId: bits.id, exam: 'SAT', rank: 1390, course: 'B.E. Electronics & Communication' },

    // IIM Ahmedabad (Using Percentile * 100 for storage ease, representing 99.5+ as rank cutoff score of 995 where scale is 1000)
    // Actually, let's store CAT cutoffs in Percentile scale directly. E.g., Rank field can store CAT score or percentile scaled to 10000 (99.5% percentile = 9950 rank units)
    // Or we can just use "Percentile" as score, where rank 99 represents 99th percentile, rank 95 represents 95th percentile.
    // Let's use Percentile (e.g. 99 for CAT, score like 1400 for SAT, rank like 100 for JEE).
    // Let's store:
    // JEE Main: Rank (lower is better, e.g., cutoffs are maximum rank like 2000)
    // NEET: Rank (lower is better, e.g., cutoff rank 100)
    // CAT: Percentile (higher is better, let's treat rank field as percentile * 100, e.g. 9950 for 99.5%)
    // SAT: Score (higher is better, e.g. 1400)
    { collegeId: iima.id, exam: 'CAT', rank: 9900, course: 'PGP in Management (Equivalent to MBA)' }, // 99.0%
    { collegeId: iima.id, exam: 'CAT', rank: 9800, course: 'PGP-FABM (Food & Agri-Business)' }, // 98.0%

    // AIIMS Delhi
    { collegeId: aiims.id, exam: 'NEET', rank: 50, course: 'MBBS (Bachelor of Medicine & Bachelor of Surgery)' },
    { collegeId: aiims.id, exam: 'NEET', rank: 1500, course: 'B.Sc. Nursing' },

    // SRCC Delhi (We'll assume CUET/SAT is used, or CAT. Let's use SAT for SRCC at 1350)
    { collegeId: srcc.id, exam: 'SAT', rank: 1350, course: 'B.Com (Hons)' },
    { collegeId: srcc.id, exam: 'SAT', rank: 1380, course: 'B.A. (Hons) Economics' },

    // NID Ahmedabad
    { collegeId: nid.id, exam: 'SAT', rank: 1250, course: 'B.Des in Product Design' },
  ];

  for (const cutoff of cutoffData) {
    await prisma.cutoff.create({ data: cutoff });
  }

  console.log('Cutoffs seeded.');

  // Create Reviews
  const reviewsData = [
    {
      collegeId: iitb.id,
      userId: user1.id,
      rating: 4.8,
      academicsRating: 5.0,
      infrastructureRating: 4.5,
      placementRating: 5.0,
      socialLifeRating: 4.7,
      comment: 'An absolute dream institute. Academics are highly challenging but rewarding. Placement cell works wonders and the campus culture is amazing. The host of tech fests and green Powai environment make it unparalleled.',
    },
    {
      collegeId: iitb.id,
      userId: user2.id,
      rating: 4.6,
      academicsRating: 4.5,
      infrastructureRating: 4.2,
      placementRating: 5.0,
      socialLifeRating: 4.7,
      comment: 'Academic load is extremely high. Infrastructure in older hostels needs upgrades, but the newly constructed ones are amazing. Placements and research facilities are easily the best in the country.',
    },
    {
      collegeId: bits.id,
      userId: user2.id,
      rating: 4.7,
      academicsRating: 4.6,
      infrastructureRating: 4.8,
      placementRating: 4.6,
      socialLifeRating: 4.8,
      comment: 'Zero attendance policy gives you the ultimate freedom to pursue your startups, competitive programming or hobbies. Practice school ensures you have a top tier internship on your resume before you graduate.',
    },
    {
      collegeId: iima.id,
      userId: user3.id,
      rating: 5.0,
      academicsRating: 5.0,
      infrastructureRating: 5.0,
      placementRating: 5.0,
      socialLifeRating: 5.0,
      comment: 'Rigorous case-study based pedagogy that prepares you for high-stakes business environments. Campus life is filled with case competitions, sleepless nights, and the most intellectual peers you can find.',
    },
  ];

  for (const review of reviewsData) {
    await prisma.review.create({ data: review });
  }

  console.log('Reviews seeded.');

  // Create Discussions (Q&A)
  const q1 = await prisma.question.create({
    data: {
      title: 'How is the hostel culture at IIT Bombay?',
      content: 'I recently cleared JEE Advanced and might get Computer Science at IIT Bombay. Can someone share how the hostel culture, food, and student community are in Powai?',
      tags: ['IIT Bombay', 'Hostel Life', 'Campus'],
      userId: user2.id,
      collegeId: iitb.id,
    },
  });

  await prisma.answer.create({
    data: {
      content: 'Congratulations on your JEE rank! Hostel life in IIT Bombay is incredibly active. The campus never sleeps. Older hostels (H3, H4) have smaller rooms but a legendary brotherhood. Modern hostels like H16/H18 are like apartments. Mess food is decent, and there are many eateries (like Nescafe, H12 canteen) that open till 3 AM.',
      userId: user3.id,
      questionId: q1.id,
    },
  });

  const q2 = await prisma.question.create({
    data: {
      title: 'Should I choose BITS Pilani CS or IIT Kharagpur Electrical?',
      content: 'I have a dilemma between choosing Computer Science at BITS Pilani (main campus) vs Electrical Engineering at IIT Kharagpur. I am highly interested in software roles but parents prefer the IIT tag. Any advice?',
      tags: ['BITS Pilani', 'IIT Kharagpur', 'Branch Choice'],
      userId: user1.id,
      collegeId: bits.id,
    },
  });

  await prisma.answer.create({
    data: {
      content: 'If you are absolutely certain about coding/software roles, choose BITS Pilani CS. The curriculum is modern, practice school placements are outstanding, and coding culture (GSoc, ICPC) is matching top IITs. If you care more about government jobs, public sector, or the brand name strictly for MS applications, IIT Kharagpur Electrical is also a stellar choice. BITS has zero attendance policy which is great for self-study.',
      userId: user3.id,
      questionId: q2.id,
    },
  });

  console.log('Discussions seeded.');
  console.log('Database seeding complete successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
