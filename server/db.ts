import { eq, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  threatEvents,
  incidents,
  alerts,
  fileAnalysis,
  auditLogs,
  sessions,
  consentRecords,
  InsertThreatEvent,
  InsertIncident,
  InsertAlert,
  InsertFileAnalysis,
  InsertAuditLog,
  InsertSession,
  InsertConsentRecord,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Threat events queries
export async function getThreatEventsNearby(
  latitude: number,
  longitude: number,
  radiusKm: number = 30
) {
  const db = await getDb();
  if (!db) return [];

  // Simple distance calculation (rough approximation)
  // In production, use PostGIS or similar for accurate geospatial queries
  const latDelta = radiusKm / 111; // 1 degree ≈ 111 km
  const lonDelta = radiusKm / (111 * Math.cos((latitude * Math.PI) / 180));

  return await db
    .select()
    .from(threatEvents)
    .where(
      sql`latitude BETWEEN ${latitude - latDelta} AND ${latitude + latDelta}
        AND longitude BETWEEN ${longitude - lonDelta} AND ${longitude + lonDelta}`
    )
    .orderBy(desc(threatEvents.createdAt))
    .limit(100);
}

export async function createThreatEvent(event: InsertThreatEvent) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(threatEvents).values(event);
  return result;
}

// Incident queries
export async function getUserIncidents(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(incidents)
    .where(eq(incidents.userId, userId))
    .orderBy(desc(incidents.createdAt));
}

export async function createIncident(incident: InsertIncident) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(incidents).values(incident);
}

export async function updateIncidentStatus(incidentId: number, status: string) {
  const db = await getDb();
  if (!db) return null;

  return await db
    .update(incidents)
    .set({ status: status as any })
    .where(eq(incidents.id, incidentId));
}

// Alert queries
export async function getUserAlerts(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(alerts)
    .where(eq(alerts.userId, userId))
    .orderBy(desc(alerts.createdAt));
}

export async function createAlert(alert: InsertAlert) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(alerts).values(alert);
}

// File analysis queries
export async function getUserFileAnalysis(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(fileAnalysis)
    .where(eq(fileAnalysis.userId, userId))
    .orderBy(desc(fileAnalysis.createdAt));
}

export async function createFileAnalysis(analysis: InsertFileAnalysis) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(fileAnalysis).values(analysis);
}

// Audit log queries
export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(auditLogs).values(log);
}

export async function getAuditLogs(userId?: number, limit: number = 100) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(auditLogs) as any;
  if (userId) {
    query = query.where(eq(auditLogs.userId, userId));
  }
  return await query.orderBy(desc(auditLogs.createdAt)).limit(limit);
}

// Session queries
export async function createSession(session: InsertSession) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(sessions).values(session);
}

export async function getUserSessions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(sessions)
    .where(eq(sessions.userId, userId))
    .orderBy(desc(sessions.lastActivity));
}

// Consent queries
export async function recordConsent(
  userId: number,
  permissionType: string,
  granted: boolean
) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(consentRecords).values({
    userId,
    permissionType,
    granted,
  });
}

export async function getUserConsents(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(consentRecords)
    .where(eq(consentRecords.userId, userId));
}
