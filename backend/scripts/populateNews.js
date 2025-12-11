const mongoose = require('mongoose');
const News = require('../models/News');
require('dotenv').config();

const sampleNews = [
  {
    title: "Revolutionary Cancer Treatment Shows 95% Success Rate in Clinical Trials",
    content: "A groundbreaking new immunotherapy treatment has shown remarkable success in phase III clinical trials, with a 95% success rate in treating aggressive forms of cancer. The treatment, developed by researchers at leading medical institutions, works by enhancing the body's natural immune response to target and destroy cancer cells. This breakthrough could potentially revolutionize cancer treatment and offer hope to millions of patients worldwide.",
    summary: "New immunotherapy treatment achieves 95% success rate in clinical trials, offering hope for cancer patients",
    category: "research",
    imageUrl: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800",
    sourceName: "Medical Research Today",
    author: "Dr. Sarah Johnson",
    publishedDate: new Date('2025-11-01'),
    tags: ["cancer", "immunotherapy", "clinical trials", "breakthrough"],
    isVerified: true,
    isActive: true
  },
  {
    title: "WHO Announces New COVID-19 Variant Monitoring Protocol",
    content: "The World Health Organization has unveiled a comprehensive new protocol for monitoring and responding to COVID-19 variants. The system includes advanced genomic surveillance, rapid response mechanisms, and enhanced international cooperation. This initiative aims to ensure the global health community can quickly identify and respond to emerging variants of concern.",
    summary: "WHO introduces enhanced monitoring system for COVID-19 variants with global cooperation",
    category: "covid",
    imageUrl: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800",
    sourceName: "World Health Organization",
    author: "WHO Communications Team",
    publishedDate: new Date('2025-10-30'),
    tags: ["COVID-19", "WHO", "variants", "public health"],
    isVerified: true,
    isActive: true
  },
  {
    title: "AI-Powered Diagnostic Tool Detects Heart Disease with 98% Accuracy",
    content: "Artificial intelligence is transforming cardiovascular medicine with a new diagnostic tool that can detect heart disease with 98% accuracy. The AI system analyzes patient data, medical imaging, and genetic markers to provide early detection of cardiovascular conditions. Hospitals worldwide are beginning to adopt this technology to improve patient outcomes.",
    summary: "New AI diagnostic tool achieves 98% accuracy in detecting heart disease early",
    category: "technology",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800",
    sourceName: "Medical Technology Review",
    author: "Dr. Michael Chen",
    publishedDate: new Date('2025-10-29'),
    tags: ["AI", "heart disease", "diagnostics", "technology"],
    isVerified: true,
    isActive: true
  },
  {
    title: "Mediterranean Diet Linked to 40% Reduction in Dementia Risk",
    content: "A comprehensive 20-year study involving over 100,000 participants has found that adherence to a Mediterranean diet is associated with a 40% reduction in dementia risk. The diet, rich in olive oil, fish, fruits, vegetables, and whole grains, shows significant neuroprotective benefits. Researchers recommend dietary interventions as a key strategy for brain health.",
    summary: "Long-term study reveals Mediterranean diet reduces dementia risk by 40%",
    category: "wellness",
    imageUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800",
    sourceName: "Nutrition & Health Journal",
    author: "Dr. Emily Rodriguez",
    publishedDate: new Date('2025-10-28'),
    tags: ["nutrition", "dementia", "brain health", "Mediterranean diet"],
    isVerified: true,
    isActive: true
  },
  {
    title: "New Alzheimer's Drug Receives FDA Approval After Breakthrough Results",
    content: "The FDA has approved a new Alzheimer's disease medication following clinical trials that demonstrated significant cognitive improvements in patients. The drug, which targets amyloid plaques in the brain, represents a major advancement in treating this progressive neurological disorder. Availability is expected to begin within the next quarter.",
    summary: "FDA approves new Alzheimer's drug showing significant cognitive improvements",
    category: "disease",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800",
    sourceName: "FDA News",
    author: "FDA Press Office",
    publishedDate: new Date('2025-10-27'),
    tags: ["Alzheimer's", "FDA", "drug approval", "neurology"],
    isVerified: true,
    isActive: true
  },
  {
    title: "Universal Flu Vaccine Shows Promise in Early Human Trials",
    content: "Scientists have developed a universal flu vaccine that could provide protection against all influenza strains. Early phase trials show the vaccine generates a broad immune response, potentially eliminating the need for annual flu shots. This breakthrough could transform seasonal flu prevention and save thousands of lives annually.",
    summary: "Universal flu vaccine demonstrates effectiveness against all influenza strains in trials",
    category: "vaccination",
    imageUrl: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800",
    sourceName: "Vaccine Research Institute",
    author: "Dr. Robert Kim",
    publishedDate: new Date('2025-10-26'),
    tags: ["vaccine", "influenza", "immunization", "prevention"],
    isVerified: true,
    isActive: true
  },
  {
    title: "Telemedicine Adoption Increases Patient Access to Healthcare by 300%",
    content: "A nationwide study reveals that telemedicine adoption has increased patient access to healthcare services by 300% over the past three years. Rural and underserved communities have particularly benefited from virtual consultations, reducing travel time and healthcare costs while improving health outcomes.",
    summary: "Telemedicine dramatically improves healthcare access, especially in rural areas",
    category: "technology",
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800",
    sourceName: "Digital Health Today",
    author: "Jennifer Martinez",
    publishedDate: new Date('2025-10-25'),
    tags: ["telemedicine", "healthcare access", "digital health", "rural health"],
    isVerified: true,
    isActive: true
  },
  {
    title: "Exercise Prescription Program Reduces Hospital Readmissions by 50%",
    content: "A new exercise prescription program has shown remarkable results in reducing hospital readmissions by 50%. Patients following personalized exercise plans developed by healthcare professionals experienced fewer complications and faster recovery times. The program is now being implemented in hospitals nationwide.",
    summary: "Personalized exercise programs cut hospital readmissions in half",
    category: "wellness",
    imageUrl: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800",
    sourceName: "Fitness & Medicine Journal",
    author: "Dr. Lisa Thompson",
    publishedDate: new Date('2025-10-24'),
    tags: ["exercise", "prevention", "hospital readmission", "fitness"],
    isVerified: true,
    isActive: true
  },
  {
    title: "Gene Therapy Cures Rare Blood Disorder in Groundbreaking Trial",
    content: "Researchers have successfully used gene therapy to cure a rare genetic blood disorder in a landmark clinical trial. All participants showed complete remission with no adverse effects. This success opens doors for treating other genetic conditions and represents a major milestone in personalized medicine.",
    summary: "Gene therapy achieves complete cure for rare blood disorder in clinical trial",
    category: "research",
    imageUrl: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800",
    sourceName: "Genetic Medicine Quarterly",
    author: "Dr. David Park",
    publishedDate: new Date('2025-10-23'),
    tags: ["gene therapy", "genetics", "blood disorder", "cure"],
    isVerified: true,
    isActive: true
  },
  {
    title: "Mental Health Apps Show 65% Improvement in Depression Symptoms",
    content: "A comprehensive meta-analysis of digital mental health interventions reveals that mental health apps can improve depression symptoms by 65% when used consistently. The study examined various cognitive behavioral therapy-based apps and found them to be effective supplements to traditional therapy.",
    summary: "Digital mental health apps prove effective in treating depression symptoms",
    category: "wellness",
    imageUrl: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=800",
    sourceName: "Mental Health Digital",
    author: "Dr. Amanda White",
    publishedDate: new Date('2025-10-22'),
    tags: ["mental health", "depression", "digital health", "CBT"],
    isVerified: true,
    isActive: true
  },
  {
    title: "3D-Printed Organs Successfully Transplanted in Human Patients",
    content: "In a medical first, surgeons have successfully transplanted 3D-printed organs into human patients. The bio-printed tissues, created using the patient's own cells, eliminate rejection risks. This revolutionary technique could solve the organ shortage crisis and save countless lives.",
    summary: "First successful human transplant of 3D-printed organs marks medical milestone",
    category: "technology",
    imageUrl: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800",
    sourceName: "Biomedical Engineering Today",
    author: "Dr. James Wilson",
    publishedDate: new Date('2025-10-21'),
    tags: ["3D printing", "organ transplant", "bioengineering", "innovation"],
    isVerified: true,
    isActive: true
  },
  {
    title: "New Blood Test Detects 50 Types of Cancer Before Symptoms Appear",
    content: "Scientists have developed a revolutionary blood test that can detect over 50 types of cancer before symptoms appear, with high accuracy. The multi-cancer early detection test analyzes cell-free DNA in blood samples and could transform cancer screening and significantly improve survival rates.",
    summary: "Revolutionary blood test can detect 50+ cancers in early stages",
    category: "research",
    imageUrl: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800",
    sourceName: "Oncology Research Review",
    author: "Dr. Patricia Lee",
    publishedDate: new Date('2025-10-20'),
    tags: ["cancer", "early detection", "blood test", "screening"],
    isVerified: true,
    isActive: true
  }
];

async function populateNews() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mediconnect');
    console.log('✅ Connected to MongoDB');
    
    // Clear existing news (optional)
    // await News.deleteMany({});
    // console.log('🗑️  Cleared existing news');
    
    // Insert sample news
    const result = await News.insertMany(sampleNews);
    console.log(`✅ Successfully added ${result.length} news articles`);
    
    // Display summary
    const categories = await News.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    
    console.log('\n📊 News by Category:');
    categories.forEach(cat => {
      console.log(`   ${cat._id}: ${cat.count} articles`);
    });
    
    console.log('\n🎉 News population completed successfully!');
    console.log('🌐 Visit http://localhost:3000/medical-news to view the news');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error populating news:', error);
    process.exit(1);
  }
}

populateNews();
