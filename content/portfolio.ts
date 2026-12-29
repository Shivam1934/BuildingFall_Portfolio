export type Project = {
  id: string;
  name: string;
  category: string;
  color: "yellow" | "blue" | "accent";
  description: string;
  image: { src: string; alt: string; width: number; height: number };
  links: readonly { label: string; href: string }[];
};

export const profile = {
  name: "Shivam Patel",
  fullName: "Shivam Shashikantbhai Patel",
  email: "shivamptl1924@gmail.com",
  phone: "+91 83203 91474",
  phoneHref: "tel:+918320391474",
  location: "Sayan, Surat - 394130",
  github: "https://github.com/Shivam1934",
  linkedin: "https://www.linkedin.com/in/patel-shivam/",
};

export const skillGroups = [
  { category: "Languages", skills: ["C", "C++", "Java", "C#", "PHP", "VB.NET", "JavaScript"] },
  { category: "Web", skills: ["HTML", "CSS"] },
  { category: "MERN stack", skills: ["MongoDB", "Express.js", "React.js", "Node.js"] },
  { category: "Frameworks & tools", skills: ["ASP.NET", "JavaFX", "Maven", "XAMPP", "JDBC", "HikariCP", "JUnit", "Mockito"] },
  { category: "Databases", skills: ["MySQL", "SQL Server", "MongoDB"] },
  { category: "Core", skills: ["OOP", "RDBMS", "DBMS", "CRUD", "RBAC", "Application support", "Troubleshooting"] },
] as const;

export const portrait = {
  src: "/images/my-char-seated-new.webp",
  alt: "An illustrated character seated in an office chair inside a corporate building, playing with a yo-yo",
  width: 982,
  height: 807,
};

export const projects: readonly Project[] = [
  {
    id: "cafe-management",
    name: "Cafe Management System",
    category: "Desktop App · March 2026",
    color: "yellow",
    description: "A Java 17 and JavaFX point-of-sale and operations app for orders, billing, inventory, employee scheduling and reporting, built with Maven. It uses a normalized 15-table MySQL database with JDBC, DAO and HikariCP, and includes live carts, discounts, coupons, multiple payment methods, loyalty points, RBAC, BCrypt authentication, and JUnit/Mockito tests.",
    image: { src: "/images/projects/cafe-management-user.jfif", alt: "Cafe Management System dashboard", width: 940, height: 560 },
    links: [
      { label: "Source", href: "https://github.com/Shivam1934/CafeMgt" },
    ],
  },
  {
    id: "hotel-management",
    name: "Hotel Management System",
    category: "Web App",
    color: "blue",
    description: "An HTML, CSS, PHP and MySQL hotel booking and property-management app with relational booking, guest and payment data, secure authentication, and role-based staff and admin dashboards. CRUD booking and payment workflows automate reservations and reduced manual processing effort by 60%.",
    image: { src: "/images/projects/hotel-management.webp", alt: "Hotel Management System booking interface", width: 954, height: 620 },
    links: [
      { label: "Source", href: "https://github.com/Shivam1934/HotelManagement" },
    ],
  },
  {
    id: "khetindia",
    name: "KhetIndia – Digital Agriculture Platform",
    category: "Web App · Ongoing",
    color: "accent",
    description: "Built an agriculture web platform with role-based dashboards for farmers, buyers, landowners, workers, and admins. Developed crop and land marketplaces, farm job hiring, expense tracking, messaging, and a social feed. Integrated the Gemini API for a streaming farming chatbot, leaf disease detection, and job application screening. Added rule-based crop, yield, and price advisory tools, plus PDF invoice generation with ReportLab.",
    image: { src: "/images/projects/khetindia-cover-user.jpg", alt: "KhetIndia agriculture platform dashboard", width: 940, height: 560 },
    links: [
      { label: "Source", href: "https://github.com/Shivam1934/KhetIndia" },
      { label: "Demo", href: "https://shivam1934.github.io/khetindia/" },
    ],
  },
];

export const experience = [
  {
    period: "November 2026 – Present",
    title: "MERN Stack Developer Intern",
    place: "Kombee Technologies",
    detail: "Building full-stack applications, REST APIs, and responsive React interfaces backed by MongoDB.",
    skills: ["MongoDB", "Express.js", "React", "Node.js"],
  },
  {
    period: "Pursuing",
    title: "M.Sc. IT (Integrated)",
    place: "J.P. Dawar Institute of Information Science & Technology, Surat",
    detail: "Final semester",
    skills: ["Java", "ASP.NET"],
  },
  {
    period: "2025",
    title: "B.Sc. IT (Integrated)",
    place: "J.P. Dawar Institute of Information Science & Technology, Surat",
    detail: "66.02%",
    skills: ["Java", "PHP", "MySQL", "ASP.NET"],
  },
  {
    period: "2020",
    title: "SSC",
    place: "P.P. Savani Chaitanya Vidya Sankul, Abrama International School, Surat (CBSE)",
    detail: "60.00%",
    skills: [],
  },
] as const;