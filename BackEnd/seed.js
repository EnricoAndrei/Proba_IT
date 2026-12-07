import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "./db.js";
import User from "./models/User.js";
import Vlog from "./models/Vlog.js";

async function seedDatabase() {
  try {
    await connectDB();

    // Reset collections so running `npm run seed` is repeatable during development.
    await Vlog.deleteMany({});
    await User.deleteMany({});

    const defaultPasswordHash = await bcrypt.hash("StudentIT2026!", 10);

    const createdUsers = await User.insertMany([
      {
        username: "andrei_dev",
        email: "andrei.popescu@lsac.ro",
        passwordHash: defaultPasswordHash,
        avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=AndreiDev",
      },
      {
        username: "maria_cs",
        email: "maria.ionescu@lsac.ro",
        passwordHash: defaultPasswordHash,
        avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=MariaCS",
      },
      {
        username: "radu_it",
        email: "radu.dumitru@lsac.ro",
        passwordHash: defaultPasswordHash,
        avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=RaduIT",
      },
    ]);

    const [andrei, maria, radu, stefan, mihai] = createdUsers;

    const createdVlogs = await Vlog.insertMany([
      {
        title: "Cum ne organizam sprinturile in Departamentul de IT",
        description:
          "Un tur scurt prin workflow-ul nostru de Git, code review si planificarea proiectelor inainte de sesiunea de examene.",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80",
        category: "Campus",
        author: andrei._id,
      },
      {
        title: "React + Vite in 10 minute: Structura curata pentru incepatori",
        description:
          "Explicam componentele reutilizabile, React Router si cum sa eviti bug-urile clasice de CSS responsive.",
        videoUrl: "https://www.youtube.com/embed/SqcY0GlETPk",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80",
        category: "Tutorials",
        author: maria._id,
      },
      {
        title: "O zi din viata la Hackathon-ul de primavara din campus",
        description:
          "De la brainstorming la 10 dimineata pana la demo-ul final din amfiteatru — cum am construit un prototip in 24 de ore.",
        videoUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
        category: "Campus",
        author: mihai._id,
      },
      {
        title: "Introducere practica in MongoDB si Mongoose",
        description:
          "Cum modelam colectii normalizate (User si Vlog) cu ObjectId si de ce stocam URL-uri in loc de fisiere binare pe disc.",
        videoUrl: "https://www.youtube.com/embed/ofme2o29ngU",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80",
        category: "Tutorials",
        author: andrei._id,
      },
      {
        title: "Setup-ul meu de Linux pentru facultate si programare",
        description:
          "Terminal, scurtaturi utile in VS Code, gestionarea versiunilor de Node si trucuri pentru productivitate in laborator.",
        videoUrl: "https://www.youtube.com/embed/wBp0Rb-ZJak",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
        category: "Tech",
        author: radu._id,
      },
      {
        title: "Ce am invatat la primul meu code review cu mentorii",
        description:
          "Cinci greseli frecvente pe care le facem la inceput in proiectele full-stack si cum sa scriem cod usor de explicat.",
        videoUrl: "https://www.youtube.com/embed/Oe421EPjeBE",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80",
        category: "Tech",
        author: stefan._id,
      },
    ]);

    console.log(
      `Seeded ${createdUsers.length} users and ${createdVlogs.length} vlogs.`
    );
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
