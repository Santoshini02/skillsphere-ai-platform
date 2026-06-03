import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  users, freelancerProfiles, gigs, proposals, reviews, messages,
  payments, notifications, disputes,
} from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { sql } from "drizzle-orm";

export async function POST() {
  try {
    // Clear existing data
    await db.execute(sql`TRUNCATE TABLE availability_slots, admin_logs, disputes, notifications, payments, messages, reviews, proposals, gigs, freelancer_profiles, users RESTART IDENTITY CASCADE`);

    const pw = await hashPassword("password123");

    // Create Users
    const insertedUsers = await db.insert(users).values([
      { name: "Sarah Mitchell", email: "admin@skillsphere.com", password: pw, role: "admin", location: "San Francisco, CA", bio: "Platform administrator", verified: true },
      { name: "John Carter", email: "john@example.com", password: pw, role: "client", location: "New York, NY", bio: "Startup founder looking for talented developers", verified: true },
      { name: "Emily Watson", email: "emily@example.com", password: pw, role: "client", location: "Los Angeles, CA", bio: "Product manager at a tech company", verified: true },
      { name: "Robert Chen", email: "robert@example.com", password: pw, role: "client", location: "Chicago, IL", bio: "E-commerce business owner", verified: true },
      { name: "Alex Kumar", email: "alex@example.com", password: pw, role: "freelancer", location: "San Francisco, CA", bio: "Full-stack developer with 5+ years of experience in React, Node.js, and cloud technologies. Passionate about building scalable web applications.", verified: true },
      { name: "Maya Johnson", email: "maya@example.com", password: pw, role: "freelancer", location: "New York, NY", bio: "UI/UX designer specializing in creating beautiful, intuitive digital experiences. Adobe Creative Suite expert.", verified: true },
      { name: "David Park", email: "david@example.com", password: pw, role: "freelancer", location: "Austin, TX", bio: "Mobile app developer specializing in React Native and Flutter. Published 10+ apps on App Store and Google Play.", verified: true },
      { name: "Priya Sharma", email: "priya@example.com", password: pw, role: "freelancer", location: "Seattle, WA", bio: "Data scientist and ML engineer with expertise in Python, TensorFlow, and big data technologies.", verified: true },
      { name: "James Wilson", email: "james@example.com", password: pw, role: "freelancer", location: "Denver, CO", bio: "DevOps engineer and cloud architect. AWS certified with experience in Kubernetes, Docker, and CI/CD pipelines.", verified: true },
    ]).returning();

    const [admin, john, emily, robert, alex, maya, david, priya, james] = insertedUsers;

    // Create Freelancer Profiles
    await db.insert(freelancerProfiles).values([
      {
        userId: alex.id, title: "Senior Full-Stack Developer",
        skills: [{ name: "React", level: 95 }, { name: "Node.js", level: 90 }, { name: "TypeScript", level: 88 }, { name: "PostgreSQL", level: 85 }, { name: "AWS", level: 80 }, { name: "Docker", level: 75 }],
        hourlyRate: 85,
        portfolio: [{ title: "E-Commerce Platform", description: "Built a scalable e-commerce platform", image: "", link: "#" }, { title: "SaaS Dashboard", description: "Real-time analytics dashboard", image: "", link: "#" }],
        certifications: [{ name: "AWS Solutions Architect", issuer: "Amazon", year: 2023 }, { name: "Meta React Developer", issuer: "Meta", year: 2022 }],
        experience: [{ title: "Senior Developer", company: "TechCorp", duration: "2021-Present", description: "Led development of microservices architecture" }, { title: "Full Stack Developer", company: "StartupXYZ", duration: "2019-2021", description: "Built MVP from scratch" }],
        availability: "available", rating: 4.8, totalReviews: 24, completedJobs: 18, totalEarnings: 42000, verificationBadge: true,
      },
      {
        userId: maya.id, title: "Senior UI/UX Designer",
        skills: [{ name: "Figma", level: 98 }, { name: "Adobe XD", level: 92 }, { name: "UI Design", level: 95 }, { name: "Prototyping", level: 90 }, { name: "User Research", level: 85 }, { name: "CSS", level: 80 }],
        hourlyRate: 75,
        portfolio: [{ title: "Finance App Redesign", description: "Complete redesign of a banking app", image: "", link: "#" }, { title: "SaaS Landing Pages", description: "High-converting landing page designs", image: "", link: "#" }],
        certifications: [{ name: "Google UX Design", issuer: "Google", year: 2023 }],
        experience: [{ title: "Lead Designer", company: "DesignStudio", duration: "2020-Present", description: "Leading design team of 5" }],
        availability: "available", rating: 4.9, totalReviews: 31, completedJobs: 25, totalEarnings: 38000, verificationBadge: true,
      },
      {
        userId: david.id, title: "Mobile App Developer",
        skills: [{ name: "React Native", level: 92 }, { name: "Flutter", level: 88 }, { name: "Swift", level: 80 }, { name: "Kotlin", level: 78 }, { name: "Firebase", level: 85 }, { name: "TypeScript", level: 82 }],
        hourlyRate: 70,
        portfolio: [{ title: "Fitness Tracker App", description: "Cross-platform fitness app", image: "", link: "#" }],
        certifications: [{ name: "Flutter Certified Developer", issuer: "Google", year: 2023 }],
        experience: [{ title: "Mobile Developer", company: "AppFactory", duration: "2020-Present", description: "Developing mobile apps" }],
        availability: "available", rating: 4.6, totalReviews: 15, completedJobs: 12, totalEarnings: 28000, verificationBadge: true,
      },
      {
        userId: priya.id, title: "Data Scientist & ML Engineer",
        skills: [{ name: "Python", level: 95 }, { name: "TensorFlow", level: 90 }, { name: "PyTorch", level: 88 }, { name: "SQL", level: 85 }, { name: "Spark", level: 82 }, { name: "NLP", level: 78 }],
        hourlyRate: 90,
        portfolio: [{ title: "Recommendation Engine", description: "ML-powered product recommendations", image: "", link: "#" }],
        certifications: [{ name: "TensorFlow Developer", issuer: "Google", year: 2023 }, { name: "AWS ML Specialty", issuer: "Amazon", year: 2022 }],
        experience: [{ title: "ML Engineer", company: "DataCorp", duration: "2019-Present", description: "Building ML pipelines" }],
        availability: "available", rating: 4.7, totalReviews: 12, completedJobs: 10, totalEarnings: 35000, verificationBadge: true,
      },
      {
        userId: james.id, title: "DevOps Engineer & Cloud Architect",
        skills: [{ name: "AWS", level: 95 }, { name: "Docker", level: 92 }, { name: "Kubernetes", level: 90 }, { name: "Terraform", level: 88 }, { name: "CI/CD", level: 92 }, { name: "Linux", level: 90 }],
        hourlyRate: 95,
        portfolio: [{ title: "Cloud Migration", description: "Migrated enterprise app to AWS", image: "", link: "#" }],
        certifications: [{ name: "AWS Solutions Architect Pro", issuer: "Amazon", year: 2023 }, { name: "CKA", issuer: "CNCF", year: 2022 }],
        experience: [{ title: "Cloud Architect", company: "CloudFirst", duration: "2020-Present", description: "Designing cloud infrastructure" }],
        availability: "busy", rating: 4.9, totalReviews: 20, completedJobs: 15, totalEarnings: 52000, verificationBadge: true,
      },
    ]);

    // Create Gigs
    const insertedGigs = await db.insert(gigs).values([
      { clientId: john.id, title: "E-Commerce Platform Development", description: "Build a modern e-commerce platform with React frontend, Node.js backend, payment integration (Stripe), inventory management, and admin dashboard. Must include user authentication, product catalog, shopping cart, and order management.", category: "Web Development", skills: ["React", "Node.js", "PostgreSQL", "Stripe"], budgetMin: 5000, budgetMax: 8000, location: "New York, NY", duration: "6-8 weeks", milestones: [{ title: "Frontend UI", amount: 2000, status: "pending" }, { title: "Backend API", amount: 2500, status: "pending" }, { title: "Payment Integration", amount: 1500, status: "pending" }, { title: "Testing & Deployment", amount: 2000, status: "pending" }], status: "open" },
      { clientId: emily.id, title: "Mobile App UI/UX Design", description: "Design a complete UI/UX for a health & wellness mobile app. Deliverables include user research, wireframes, high-fidelity mockups, interactive prototype, and design system documentation.", category: "Design", skills: ["Figma", "UI Design", "User Research", "Prototyping"], budgetMin: 3000, budgetMax: 5000, location: "Los Angeles, CA", duration: "3-4 weeks", milestones: [{ title: "User Research", amount: 800, status: "pending" }, { title: "Wireframes", amount: 1200, status: "pending" }, { title: "High-Fidelity Designs", amount: 2000, status: "pending" }], status: "open" },
      { clientId: robert.id, title: "Machine Learning Recommendation API", description: "Develop a product recommendation engine using collaborative filtering and content-based algorithms. Should handle 100K+ products with real-time inference capabilities.", category: "Data Science", skills: ["Python", "TensorFlow", "API Development", "SQL"], budgetMin: 6000, budgetMax: 10000, location: "Chicago, IL", duration: "8-10 weeks", milestones: [{ title: "Data Pipeline", amount: 2000, status: "completed" }, { title: "Model Training", amount: 3000, status: "completed" }, { title: "API Development", amount: 2500, status: "in_progress" }, { title: "Deployment", amount: 2500, status: "pending" }], status: "in_progress", assignedTo: priya.id, progress: 55 },
      { clientId: john.id, title: "Cloud Infrastructure Setup & CI/CD", description: "Set up production-ready AWS infrastructure with Kubernetes, automated CI/CD pipelines, monitoring, logging, and auto-scaling. Must include staging and production environments.", category: "DevOps", skills: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD"], budgetMin: 4000, budgetMax: 7000, location: "Remote", duration: "4-6 weeks", milestones: [{ title: "Infrastructure Design", amount: 1500, status: "completed" }, { title: "K8s Setup", amount: 2000, status: "completed" }, { title: "CI/CD Pipeline", amount: 2000, status: "completed" }, { title: "Monitoring", amount: 1500, status: "completed" }], status: "completed", assignedTo: james.id, progress: 100 },
      { clientId: emily.id, title: "Corporate Website Redesign", description: "Redesign and rebuild a corporate website with modern design, responsive layout, SEO optimization, and CMS integration. Must be fast-loading and accessible.", category: "Web Development", skills: ["React", "Next.js", "Tailwind CSS", "SEO"], budgetMin: 3000, budgetMax: 5000, location: "Los Angeles, CA", duration: "3-4 weeks", milestones: [{ title: "Design Mockups", amount: 1500, status: "pending" }, { title: "Development", amount: 2000, status: "pending" }, { title: "SEO & Launch", amount: 1500, status: "pending" }], status: "open" },
      { clientId: robert.id, title: "React Native Fitness App", description: "Build a cross-platform fitness tracking app with workout plans, progress tracking, social features, and Apple Health/Google Fit integration.", category: "Mobile Development", skills: ["React Native", "TypeScript", "Firebase", "Health APIs"], budgetMin: 7000, budgetMax: 12000, location: "Chicago, IL", duration: "10-12 weeks", milestones: [{ title: "Core Features", amount: 4000, status: "in_progress" }, { title: "Social Features", amount: 3000, status: "pending" }, { title: "Health Integration", amount: 2500, status: "pending" }, { title: "Testing", amount: 2500, status: "pending" }], status: "in_progress", assignedTo: david.id, progress: 30 },
      { clientId: john.id, title: "Data Analytics Dashboard", description: "Build a real-time analytics dashboard with interactive charts, data export, automated reports, and role-based access. Should integrate with PostgreSQL and REST APIs.", category: "Web Development", skills: ["React", "D3.js", "Node.js", "PostgreSQL"], budgetMin: 4000, budgetMax: 6000, location: "New York, NY", duration: "4-5 weeks", status: "open" },
      { clientId: emily.id, title: "AI Chatbot Development", description: "Develop an intelligent customer service chatbot using NLP. Should handle FAQs, ticket creation, and seamless handoff to human agents.", category: "AI/ML", skills: ["Python", "NLP", "TensorFlow", "API Development"], budgetMin: 5000, budgetMax: 8000, location: "Remote", duration: "6-8 weeks", status: "open" },
      { clientId: robert.id, title: "WordPress E-Commerce Migration", description: "Migrate an existing WordPress WooCommerce store to a custom React + Node.js solution with improved performance and SEO.", category: "Web Development", skills: ["React", "Node.js", "WordPress", "Migration"], budgetMin: 3000, budgetMax: 5000, location: "Chicago, IL", duration: "4-5 weeks", status: "open" },
      { clientId: john.id, title: "Blockchain Smart Contract Development", description: "Develop and audit Solidity smart contracts for a DeFi protocol. Includes staking, liquidity pools, and governance mechanisms.", category: "Blockchain", skills: ["Solidity", "Web3", "Ethereum", "Smart Contracts"], budgetMin: 8000, budgetMax: 15000, location: "Remote", duration: "8-12 weeks", status: "open" },
    ]).returning();

    // Create Proposals
    await db.insert(proposals).values([
      { gigId: insertedGigs[0].id, freelancerId: alex.id, description: "I have extensive experience building e-commerce platforms with React and Node.js. I previously built a similar platform for a fashion retailer that processes $2M+ in annual transactions. I can deliver a high-quality solution within your timeline and budget.", bidAmount: 7000, estimatedDays: 45, status: "pending" },
      { gigId: insertedGigs[0].id, freelancerId: david.id, description: "While I primarily focus on mobile, I have strong React skills and have built several web-based e-commerce solutions. I can leverage my experience with payment integrations to deliver a robust platform.", bidAmount: 6500, estimatedDays: 50, status: "pending" },
      { gigId: insertedGigs[1].id, freelancerId: maya.id, description: "UI/UX design is my specialty. I've designed 15+ mobile apps including two health & wellness apps. I follow a user-centered design process and will deliver comprehensive design documentation.", bidAmount: 4000, estimatedDays: 25, status: "accepted" },
      { gigId: insertedGigs[4].id, freelancerId: alex.id, description: "I specialize in Next.js and modern web development. I've redesigned several corporate sites achieving 40%+ improvement in performance scores and significant SEO gains.", bidAmount: 4500, estimatedDays: 28, status: "pending" },
      { gigId: insertedGigs[4].id, freelancerId: maya.id, description: "I can handle both the design and frontend development for this project. My background in both UI design and CSS ensures pixel-perfect implementation.", bidAmount: 4200, estimatedDays: 25, status: "pending" },
      { gigId: insertedGigs[6].id, freelancerId: alex.id, description: "I have built multiple analytics dashboards with React and D3.js. I can create a highly interactive and performant dashboard that meets all your requirements.", bidAmount: 5500, estimatedDays: 35, status: "pending" },
      { gigId: insertedGigs[7].id, freelancerId: priya.id, description: "With my background in NLP and machine learning, I can build an intelligent chatbot that truly understands user intent and provides accurate responses.", bidAmount: 7000, estimatedDays: 50, status: "pending" },
    ]);

    // Create Reviews
    await db.insert(reviews).values([
      { gigId: insertedGigs[3].id, reviewerId: john.id, revieweeId: james.id, rating: 5, comment: "James delivered exceptional work on our cloud infrastructure. The setup is robust, well-documented, and exactly what we needed. Highly recommended!", verified: true },
      { gigId: insertedGigs[3].id, reviewerId: james.id, revieweeId: john.id, rating: 5, comment: "Great client to work with. Clear requirements, responsive communication, and timely payments.", verified: true },
      { gigId: insertedGigs[2].id, reviewerId: robert.id, revieweeId: priya.id, rating: 5, comment: "Priya's ML expertise is outstanding. The recommendation engine she built significantly improved our product discovery metrics.", verified: true },
      { gigId: insertedGigs[2].id, reviewerId: robert.id, revieweeId: alex.id, rating: 4, comment: "Alex helped with initial API integration. Good technical skills and communication.", verified: true },
      { gigId: insertedGigs[1].id, reviewerId: emily.id, revieweeId: maya.id, rating: 5, comment: "Maya's designs are stunning! She understood our vision perfectly and delivered beyond expectations. The prototype was incredibly detailed.", verified: true },
    ]);

    // Create Messages
    await db.insert(messages).values([
      { senderId: john.id, receiverId: alex.id, content: "Hi Alex, I saw your profile and I'm impressed with your experience. Would you be interested in our e-commerce project?", read: true },
      { senderId: alex.id, receiverId: john.id, content: "Thanks John! I'd love to discuss the project details. I have extensive experience with e-commerce platforms and can definitely help.", read: true },
      { senderId: john.id, receiverId: alex.id, content: "Great! The main requirements are React frontend, Node.js backend, Stripe integration, and an admin dashboard. Can we schedule a call?", read: false },
      { senderId: emily.id, receiverId: maya.id, content: "Hey Maya, your design portfolio is amazing! I'd like to discuss the health app design project.", read: true },
      { senderId: maya.id, receiverId: emily.id, content: "Thank you Emily! I'd be happy to discuss. I've designed similar health & wellness apps before.", read: true },
      { senderId: robert.id, receiverId: priya.id, content: "The recommendation engine is working great! Can we discuss the API deployment timeline?", read: true },
      { senderId: priya.id, receiverId: robert.id, content: "Absolutely! I'm planning to have the API ready for production by next week. I'll send you the deployment plan.", read: false },
    ]);

    // Create Payments
    await db.insert(payments).values([
      { gigId: insertedGigs[3].id, clientId: john.id, freelancerId: james.id, amount: 1500, status: "released", type: "milestone", description: "Infrastructure Design" },
      { gigId: insertedGigs[3].id, clientId: john.id, freelancerId: james.id, amount: 2000, status: "released", type: "milestone", description: "Kubernetes Setup" },
      { gigId: insertedGigs[3].id, clientId: john.id, freelancerId: james.id, amount: 2000, status: "released", type: "milestone", description: "CI/CD Pipeline" },
      { gigId: insertedGigs[3].id, clientId: john.id, freelancerId: james.id, amount: 1500, status: "released", type: "milestone", description: "Monitoring & Final" },
      { gigId: insertedGigs[2].id, clientId: robert.id, freelancerId: priya.id, amount: 2000, status: "released", type: "milestone", description: "Data Pipeline Setup" },
      { gigId: insertedGigs[2].id, clientId: robert.id, freelancerId: priya.id, amount: 3000, status: "released", type: "milestone", description: "Model Training" },
      { gigId: insertedGigs[2].id, clientId: robert.id, freelancerId: priya.id, amount: 2500, status: "escrow", type: "milestone", description: "API Development" },
      { gigId: insertedGigs[5].id, clientId: robert.id, freelancerId: david.id, amount: 4000, status: "escrow", type: "milestone", description: "Core Features" },
      { gigId: insertedGigs[1].id, clientId: emily.id, freelancerId: maya.id, amount: 800, status: "released", type: "milestone", description: "User Research" },
      { gigId: insertedGigs[1].id, clientId: emily.id, freelancerId: maya.id, amount: 1200, status: "escrow", type: "milestone", description: "Wireframes" },
    ]);

    // Create Notifications
    await db.insert(notifications).values([
      { userId: john.id, type: "proposal", title: "New Proposal Received", message: "Alex Kumar submitted a proposal for 'E-Commerce Platform Development'", link: `/gigs/${insertedGigs[0].id}`, read: false },
      { userId: john.id, type: "proposal", title: "New Proposal Received", message: "David Park submitted a proposal for 'E-Commerce Platform Development'", link: `/gigs/${insertedGigs[0].id}`, read: false },
      { userId: alex.id, type: "gig", title: "New Matching Gig", message: "A new gig matching your skills was posted: 'Corporate Website Redesign'", link: `/gigs/${insertedGigs[4].id}`, read: false },
      { userId: maya.id, type: "proposal_accepted", title: "Proposal Accepted! 🎉", message: "Your proposal for 'Mobile App UI/UX Design' was accepted", link: `/gigs/${insertedGigs[1].id}`, read: true },
      { userId: james.id, type: "payment", title: "Payment Released! 💰", message: "$7,000 total has been released to your account", link: "/payments", read: true },
      { userId: priya.id, type: "payment", title: "Payment in Escrow", message: "$2,500 has been placed in escrow for API Development milestone", link: "/payments", read: false },
      { userId: david.id, type: "payment", title: "Payment in Escrow", message: "$4,000 has been placed in escrow for Core Features milestone", link: "/payments", read: false },
    ]);

    // Create a dispute for demo
    await db.insert(disputes).values([
      { gigId: insertedGigs[2].id, raisedById: robert.id, againstId: priya.id, reason: "The API development milestone is 2 weeks behind the agreed schedule. I would like to discuss timeline adjustments or partial refund.", status: "under_review", resolution: null, evidence: [{ type: "text", content: "Original timeline agreement was for completion by March 15th" }] },
    ]);

    return NextResponse.json({ message: "Database seeded successfully with demo data!", users: insertedUsers.length, gigs: insertedGigs.length });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Failed to seed database", details: String(error) }, { status: 500 });
  }
}
