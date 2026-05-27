import { db, eq, users, type User } from "@repo/database";

export interface UpsertGoogleUserInput {
  name: string;
  email: string;
  image: string | null;
}

export interface CreateCredentialsUserInput {
  name: string;
  email: string;
  password: string;
}

export class UserService {
  public async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  public async findById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  public async upsertGoogleUser(input: UpsertGoogleUserInput): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        image: input.image,
        provider: "google",
        emailVerified: true,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: input.name,
          image: input.image,
          provider: "google",
          emailVerified: true,
        },
      })
      .returning();

    if (!user) {
      throw new Error("Unable to persist Google user");
    }

    return user;
  }

  public async createCredentialsUser(input: CreateCredentialsUserInput): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        password: input.password,
        provider: "credentials",
        emailVerified: false,
      })
      .returning();

    if (!user) {
      throw new Error("Unable to create user");
    }

    return user;
  }
}

export const userService = new UserService();
