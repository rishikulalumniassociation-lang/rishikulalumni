// ============================================================
// store.ts — ALL data via Supabase PostgreSQL (no localStorage)
// ============================================================
import { supabase } from "./supabase";
import {
  AlumniProfile,
  LifetimeAchiever,
  ShradhanjaliRecord,
  PasswordResetRequest,
  CommunityAchievement,
  AssociationEvent,
  AchieverNomination,
  CommunityPost,
  CommunityPostReport,
  PostComment,
  NotificationItem,
  ConnectionRequestItem,
  BirthdayWishItem,
} from "@/types";

// ---------------------------------------------------------------------------
// Helpers: camelCase ↔ snake_case field mapping
// ---------------------------------------------------------------------------

function rowToProfile(row: Record<string, unknown>): AlumniProfile {
  const rawUgDegree = row.ug_degree as string | undefined;
  const rawPgDegree = row.pg_degree as string | undefined;

  let ugDegree = rawUgDegree;
  let ugPassoutYear: number | undefined = row.ug_passout_year as number | undefined;

  if (rawUgDegree && typeof rawUgDegree === "string" && rawUgDegree.includes(":")) {
    const parts = rawUgDegree.split(":");
    ugDegree = parts[0];
    const parsed = parseInt(parts[1], 10);
    if (!isNaN(parsed)) ugPassoutYear = parsed;
  }
  if (!ugPassoutYear && row.ug_batch_year) {
    ugPassoutYear = Number(row.ug_batch_year) + 5;
  }

  let pgDegree = rawPgDegree;
  let pgPassoutYear: number | undefined = row.pg_passout_year as number | undefined;

  if (rawPgDegree && typeof rawPgDegree === "string" && rawPgDegree.includes(":")) {
    const parts = rawPgDegree.split(":");
    pgDegree = parts[0];
    const parsed = parseInt(parts[1], 10);
    if (!isNaN(parsed)) pgPassoutYear = parsed;
  }
  if (!pgPassoutYear && row.pg_batch_year) {
    pgPassoutYear = Number(row.pg_batch_year) + 3;
  }

  return {
    id: row.id as string,
    fullName: row.full_name as string,
    fullNameHindi: row.full_name_hindi as string | undefined,
    username: row.username as string,
    passwordHash: row.password_hash as string,
    email: row.email as string,
    mobile: row.mobile as string,
    whatsappNumber: row.whatsapp_number as string,
    dateOfBirth: row.date_of_birth as string,
    gender: (row.gender as string | undefined) || undefined,
    avatarUrl: row.avatar_url as string | undefined,
    coverUrl: row.cover_url as string | undefined,
    rishikulEducation: row.rishikul_education as AlumniProfile["rishikulEducation"],
    ugBatchYear: row.ug_batch_year as number | undefined,
    ugPassoutYear,
    ugDegree,
    pgBatchYear: row.pg_batch_year as number | undefined,
    pgPassoutYear,
    pgDegree,
    specialization: row.specialization as AlumniProfile["specialization"],
    isExpert: row.is_expert as boolean | undefined,
    diseaseSpecialty: row.disease_specialty as string | undefined,
    specialtyDescription: row.specialty_description as string | undefined,
    acceptingShishya: row.accepting_shishya as boolean | undefined,
    shishyaRequirement: row.shishya_requirement as string | undefined,
    jobType: row.job_type as AlumniProfile["jobType"],
    designation: row.designation as string,
    workplace: row.workplace as string,
    city: row.city as string,
    state: row.state as string,
    address: row.address as string | undefined,
    country: row.country as string,
    bio: row.bio as string | undefined,
    bloodGroup: row.blood_group as string | undefined,
    achievements: row.achievements as string[] | undefined,
    specialAchievements: (row.special_achievements as unknown[] | undefined) as AlumniProfile["specialAchievements"],
    workHistory: (row.work_history as unknown[] | undefined) as AlumniProfile["workHistory"],
    familyAlumniRelations: (row.family_alumni_relations as unknown[] | undefined) as AlumniProfile["familyAlumniRelations"],
    teacherAlumniIds: row.teacher_alumni_ids as string[] | undefined,
    connectedAlumniIds: row.connected_alumni_ids as string[] | undefined,
    isDeceased: row.is_deceased as boolean | undefined,
    dateOfDemise: row.date_of_demise as string | undefined,
    demiseTribute: row.demise_tribute as string | undefined,
    membershipId: row.membership_id as string,
    membershipTier: row.membership_tier as AlumniProfile["membershipTier"],
    isVerified: row.is_verified as boolean,
    approvalStatus: row.approval_status as AlumniProfile["approvalStatus"],
    joinedDate: row.joined_date as string,
    isRishikulStambh: Boolean(row.is_rishikul_stambh),
    donationAmount: row.donation_amount != null ? Number(row.donation_amount) : undefined,
    donationNote: (row.donation_note as string | undefined) || undefined,
  };
}

function profileToRow(p: AlumniProfile): Record<string, unknown> {
  const cleanUgDegree = (p.ugDegree || "BAMS").split(":")[0];
  const cleanPgDegree = p.pgDegree ? p.pgDegree.split(":")[0] : null;

  return {
    id: p.id,
    full_name: p.fullName,
    full_name_hindi: p.fullNameHindi ?? null,
    username: p.username,
    password_hash: p.passwordHash ?? "",
    email: p.email ?? null,
    mobile: p.mobile,
    whatsapp_number: p.whatsappNumber,
    date_of_birth: p.dateOfBirth,
    gender: p.gender ?? "Male",
    avatar_url: p.avatarUrl ?? null,
    rishikul_education: p.rishikulEducation,
    ug_batch_year: p.ugBatchYear ?? null,
    ug_degree: p.ugPassoutYear ? `${cleanUgDegree}:${p.ugPassoutYear}` : (p.ugDegree ?? "BAMS"),
    pg_batch_year: p.pgBatchYear ?? null,
    pg_degree: p.pgPassoutYear ? `${cleanPgDegree || "MD"}:${p.pgPassoutYear}` : cleanPgDegree,
    specialization: (p.rishikulEducation === "UG" ? null : (p.specialization || null)),
    is_expert: p.isExpert ?? false,
    disease_specialty: p.diseaseSpecialty ?? null,
    specialty_description: p.specialtyDescription ?? null,
    accepting_shishya: p.acceptingShishya ?? false,
    shishya_requirement: p.shishyaRequirement ?? null,
    job_type: p.jobType,
    designation: p.designation ?? null,
    workplace: p.workplace ?? null,
    city: p.city,
    state: p.state,
    address: p.address ?? null,
    country: p.country ?? "India",
    bio: p.bio ?? null,
    blood_group: p.bloodGroup ?? null,
    achievements: p.achievements ?? [],
    special_achievements: p.specialAchievements ?? [],
    work_history: p.workHistory ?? [],
    family_alumni_relations: p.familyAlumniRelations ?? [],
    teacher_alumni_ids: p.teacherAlumniIds ?? [],
    connected_alumni_ids: p.connectedAlumniIds ?? [],
    is_deceased: p.isDeceased ?? false,
    date_of_demise: p.dateOfDemise ?? null,
    demise_tribute: p.demiseTribute ?? null,
    membership_id: p.membershipId,
    membership_tier: p.membershipTier,
    is_verified: p.isVerified,
    approval_status: p.approvalStatus,
    joined_date: p.joinedDate,
    is_rishikul_stambh: p.isRishikulStambh ?? false,
    donation_amount: p.donationAmount ?? null,
    donation_note: p.donationNote ?? null,
  };
}

function rowToAchiever(row: Record<string, unknown>): LifetimeAchiever {
  return {
    id: row.id as string,
    name: row.name as string,
    nameHindi: row.name_hindi as string | undefined,
    batchYear: row.batch_year as number,
    degree: row.degree as string,
    photoUrl: row.photo_url as string,
    title: row.title as string,
    citation: row.citation as string,
    awards: row.awards as string[],
    currentRole: row.current_role as string,
    orderIndex: row.order_index as number | undefined,
  };
}

function rowToShradhanjali(row: Record<string, unknown>): ShradhanjaliRecord {
  return {
    id: row.id as string,
    alumniId: row.alumni_id as string | undefined,
    name: row.name as string,
    nameHindi: row.name_hindi as string | undefined,
    batchYear: row.batch_year as number,
    degree: row.degree as string,
    photoUrl: row.photo_url as string,
    dateOfDemise: row.date_of_demise as string,
    tribute: row.tribute as string,
    condolencesCount: row.condolences_count as number,
    postedBy: row.posted_by as string,
  };
}

function rowToPasswordReset(row: Record<string, unknown>): PasswordResetRequest {
  return {
    id: row.id as string,
    alumniId: row.alumni_id as string,
    fullName: row.full_name as string,
    username: row.username as string,
    mobile: row.mobile as string,
    email: row.email as string,
    requestedAt: row.requested_at as string,
    status: row.status as "pending" | "resolved",
    newPasswordAssigned: row.new_password_assigned as string | undefined,
  };
}

function rowToNomination(row: Record<string, unknown>): AchieverNomination {
  return {
    id: row.id as string,
    nomineeName: row.nominee_name as string,
    nomineeNameHindi: row.nominee_name_hindi as string | undefined,
    nomineeId: row.nominee_id as string | undefined,
    nomineeBatchYear: row.nominee_batch_year as number | undefined,
    nomineeDegree: row.nominee_degree as string | undefined,
    nomineePhotoUrl: row.nominee_photo_url as string | undefined,
    nomineeWorkplace: row.nominee_workplace as string | undefined,
    nomineeCity: row.nominee_city as string | undefined,
    achievementTitle: row.achievement_title as string,
    citation: row.citation as string,
    awards: row.awards as string[] | undefined,
    nominatorId: row.nominator_id as string,
    nominatorName: row.nominator_name as string,
    submittedAt: row.submitted_at as string,
    status: row.status as AchieverNomination["status"],
    adminRemarks: row.admin_remarks as string | undefined,
  };
}

function rowToCommunityAchievement(row: Record<string, unknown>): CommunityAchievement {
  return {
    id: row.id as string,
    alumniId: row.alumni_id as string,
    alumniName: row.alumni_name as string,
    alumniBatch: row.alumni_batch as string | undefined,
    alumniCity: row.alumni_city as string | undefined,
    alumniAvatar: row.alumni_avatar as string | undefined,
    title: row.title as string,
    category: row.category as CommunityAchievement["category"],
    details: row.details as string,
    datePosted: row.date_posted as string,
    likesCount: row.likes_count as number,
  };
}

// ---------------------------------------------------------------------------
// ALUMNI PROFILES
// ---------------------------------------------------------------------------
// IN-MEMORY & SESSION CACHE FOR INSTANT 0MS SCREEN SWITCHING
// ---------------------------------------------------------------------------
let memoryAlumniCache: AlumniProfile[] | null = null;
let lastAlumniFetchTime = 0;
const ALUMNI_CACHE_TTL_MS = 90 * 1000; // 90 seconds fresh cache

export function invalidateAlumniCache() {
  memoryAlumniCache = null;
  lastAlumniFetchTime = 0;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.removeItem("rishikul_alumni_cache");
      sessionStorage.removeItem("rishikul_alumni_cache_time");
    } catch {}
  }
}

export const PUBLIC_PROFILE_SELECT = `
  id,
  full_name,
  full_name_hindi,
  username,
  email,
  mobile,
  whatsapp_number,
  date_of_birth,
  gender,
  avatar_url,
  rishikul_education,
  ug_batch_year,
  ug_degree,
  pg_batch_year,
  pg_degree,
  specialization,
  is_expert,
  disease_specialty,
  specialty_description,
  accepting_shishya,
  shishya_requirement,
  job_type,
  designation,
  workplace,
  city,
  state,
  address,
  country,
  bio,
  blood_group,
  achievements,
  special_achievements,
  work_history,
  family_alumni_relations,
  teacher_alumni_ids,
  connected_alumni_ids,
  is_deceased,
  date_of_demise,
  demise_tribute,
  membership_id,
  membership_tier,
  is_verified,
  approval_status,
  joined_date,
  created_at,
  updated_at,
  auth_user_id,
  is_migrated,
  is_rishikul_stambh,
  donation_amount,
  donation_note
`.replace(/\s+/g, " ").trim();

let inFlightAlumniPromise: Promise<AlumniProfile[]> | null = null;

export async function getAlumniList(forceFresh = false): Promise<AlumniProfile[]> {
  const now = Date.now();

  // 1. Instant 0ms return from in-memory cache
  if (!forceFresh && memoryAlumniCache && memoryAlumniCache.length > 0 && (now - lastAlumniFetchTime < ALUMNI_CACHE_TTL_MS)) {
    return memoryAlumniCache;
  }

  // 2. Return in-flight request if another caller already initiated a query
  if (!forceFresh && inFlightAlumniPromise) {
    return inFlightAlumniPromise;
  }

  // 3. Instant return from sessionStorage if memory cache was cleared (e.g. across page refreshes)
  if (!forceFresh && !memoryAlumniCache && typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem("rishikul_alumni_cache");
      const cachedTime = sessionStorage.getItem("rishikul_alumni_cache_time");
      if (cached && cachedTime && (now - Number(cachedTime) < ALUMNI_CACHE_TTL_MS)) {
        memoryAlumniCache = JSON.parse(cached);
        lastAlumniFetchTime = Number(cachedTime);
        return memoryAlumniCache!;
      }
    } catch {}
  }

  // 4. Fetch from Supabase with in-flight lock
  inFlightAlumniPromise = (async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select(PUBLIC_PROFILE_SELECT as any)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("getAlumniList:", error.message);
        return memoryAlumniCache || [];
      }

      const profiles = ((data as unknown as Record<string, unknown>[]) ?? []).map(rowToProfile);
      memoryAlumniCache = profiles;
      lastAlumniFetchTime = Date.now();

      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem("rishikul_alumni_cache", JSON.stringify(profiles));
          sessionStorage.setItem("rishikul_alumni_cache_time", String(lastAlumniFetchTime));
        } catch {}
      }

      return profiles;
    } finally {
      inFlightAlumniPromise = null;
    }
  })();

  return inFlightAlumniPromise;
}

export async function saveAlumniList(list: AlumniProfile[]): Promise<void> {
  // Used only by admin bulk operations — upsert full list
  for (const profile of list) {
    await supabase.from("profiles").upsert(profileToRow(profile), { onConflict: "id" });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("alumni_updated"));
}

export async function getAlumniById(id: string): Promise<AlumniProfile | null> {
  const { data, error } = await supabase.from("profiles").select(PUBLIC_PROFILE_SELECT as any).eq("id", id).maybeSingle();
  if (error || !data) return null;
  return rowToProfile(data as unknown as Record<string, unknown>);
}

export async function getAlumniByUsername(identifier: string): Promise<AlumniProfile | null> {
  const clean = (identifier || "").trim();
  if (!clean) return null;

  // 1. Try username exact match
  const resUser = await supabase.from("profiles").select(PUBLIC_PROFILE_SELECT as any).eq("username", clean).maybeSingle();
  if (resUser.data) return rowToProfile(resUser.data as unknown as Record<string, unknown>);

  // 2. Try email match if identifier has @
  if (clean.includes("@")) {
    const resEmail = await supabase.from("profiles").select(PUBLIC_PROFILE_SELECT as any).ilike("email", clean).maybeSingle();
    if (resEmail.data) return rowToProfile(resEmail.data as unknown as Record<string, unknown>);
  }

  // 3. Try mobile / phone variants
  const digits = clean.replace(/\D/g, "");
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    const resMobile = await supabase
      .from("profiles")
      .select(PUBLIC_PROFILE_SELECT as any)
      .or(`mobile.eq.${clean},mobile.eq.${digits},mobile.eq.0${last10},mobile.eq.91${last10},username.eq.${digits},username.eq.0${last10}`)
      .limit(1);
    if (resMobile.data && resMobile.data[0]) {
      return rowToProfile(resMobile.data[0] as unknown as Record<string, unknown>);
    }
  }

  return null;
}

export async function registerAlumni(profile: AlumniProfile): Promise<{ success: boolean; error?: string }> {
  const row = profileToRow(profile);
  let { error } = await supabase.from("profiles").insert(row);
  if (error && (error.message.includes("gender") || error.code === "PGRST204")) {
    const { gender, ...rest } = row;
    const retry = await supabase.from("profiles").insert(rest);
    error = retry.error;
  }
  if (error) return { success: false, error: error.message };
  if (typeof window !== "undefined") window.dispatchEvent(new Event("alumni_updated"));
  return { success: true };
}

export async function updateAlumniProfile(id: string, updates: Partial<AlumniProfile>): Promise<void> {
  // Build snake_case update object
  const snakeUpdates: Record<string, unknown> = {};
  if (updates.fullName !== undefined) snakeUpdates.full_name = updates.fullName;
  if (updates.fullNameHindi !== undefined) snakeUpdates.full_name_hindi = updates.fullNameHindi;
  if (updates.gender !== undefined) snakeUpdates.gender = updates.gender;
  if (updates.email !== undefined) snakeUpdates.email = updates.email;
  if (updates.mobile !== undefined) snakeUpdates.mobile = updates.mobile;
  if (updates.whatsappNumber !== undefined) snakeUpdates.whatsapp_number = updates.whatsappNumber;
  if (updates.avatarUrl !== undefined) snakeUpdates.avatar_url = updates.avatarUrl;
  if (updates.bio !== undefined) snakeUpdates.bio = updates.bio;
  if (updates.bloodGroup !== undefined) snakeUpdates.blood_group = updates.bloodGroup;
  if (updates.designation !== undefined) snakeUpdates.designation = updates.designation;
  if (updates.workplace !== undefined) snakeUpdates.workplace = updates.workplace;
  if (updates.city !== undefined) snakeUpdates.city = updates.city;
  if (updates.state !== undefined) snakeUpdates.state = updates.state;
  if (updates.address !== undefined) snakeUpdates.address = updates.address;
  if (updates.country !== undefined) snakeUpdates.country = updates.country;
  if (updates.jobType !== undefined) snakeUpdates.job_type = updates.jobType;
  if (updates.isExpert !== undefined) snakeUpdates.is_expert = updates.isExpert;
  if (updates.diseaseSpecialty !== undefined) snakeUpdates.disease_specialty = updates.diseaseSpecialty;
  if (updates.specialtyDescription !== undefined) snakeUpdates.specialty_description = updates.specialtyDescription;
  if (updates.acceptingShishya !== undefined) snakeUpdates.accepting_shishya = updates.acceptingShishya;
  if (updates.shishyaRequirement !== undefined) snakeUpdates.shishya_requirement = updates.shishyaRequirement;
  if (updates.workHistory !== undefined) snakeUpdates.work_history = updates.workHistory;
  if (updates.familyAlumniRelations !== undefined) snakeUpdates.family_alumni_relations = updates.familyAlumniRelations;
  if (updates.teacherAlumniIds !== undefined) snakeUpdates.teacher_alumni_ids = updates.teacherAlumniIds;
  if (updates.connectedAlumniIds !== undefined) snakeUpdates.connected_alumni_ids = updates.connectedAlumniIds;
  if (updates.specialAchievements !== undefined) snakeUpdates.special_achievements = updates.specialAchievements;
  if (updates.isVerified !== undefined) snakeUpdates.is_verified = updates.isVerified;
  if (updates.approvalStatus !== undefined) snakeUpdates.approval_status = updates.approvalStatus;
  if (updates.membershipTier !== undefined) snakeUpdates.membership_tier = updates.membershipTier;
  if (updates.isRishikulStambh !== undefined) snakeUpdates.is_rishikul_stambh = updates.isRishikulStambh;
  if (updates.donationAmount !== undefined) snakeUpdates.donation_amount = updates.donationAmount ?? null;
  if (updates.donationNote !== undefined) snakeUpdates.donation_note = updates.donationNote ?? null;
  if (updates.isDeceased !== undefined) snakeUpdates.is_deceased = updates.isDeceased;
  if (updates.dateOfDemise !== undefined) snakeUpdates.date_of_demise = updates.dateOfDemise;
  if (updates.demiseTribute !== undefined) snakeUpdates.demise_tribute = updates.demiseTribute;
  if (updates.dateOfBirth !== undefined) snakeUpdates.date_of_birth = updates.dateOfBirth;
  if (updates.rishikulEducation !== undefined) snakeUpdates.rishikul_education = updates.rishikulEducation;
  if (updates.ugBatchYear !== undefined) snakeUpdates.ug_batch_year = updates.ugBatchYear;
  if (updates.pgBatchYear !== undefined) snakeUpdates.pg_batch_year = updates.pgBatchYear;

  if (updates.ugDegree !== undefined || updates.ugPassoutYear !== undefined) {
    const baseDeg = (updates.ugDegree || "BAMS").split(":")[0];
    snakeUpdates.ug_degree = updates.ugPassoutYear ? `${baseDeg}:${updates.ugPassoutYear}` : baseDeg;
  }
  if (updates.pgDegree !== undefined || updates.pgPassoutYear !== undefined) {
    const baseDeg = (updates.pgDegree || "MD").split(":")[0];
    snakeUpdates.pg_degree = updates.pgPassoutYear ? `${baseDeg}:${updates.pgPassoutYear}` : baseDeg;
  }
  if (updates.specialization !== undefined) snakeUpdates.specialization = updates.specialization;
  if (updates.achievements !== undefined) snakeUpdates.achievements = updates.achievements;
  if (updates.username !== undefined) snakeUpdates.username = updates.username;
  if (updates.passwordHash !== undefined) snakeUpdates.password_hash = updates.passwordHash;
  snakeUpdates.updated_at = new Date().toISOString();

  let { error } = await supabase.from("profiles").update(snakeUpdates).eq("id", id);
  if (error && (error.message.includes("gender") || error.code === "PGRST204")) {
    delete snakeUpdates.gender;
    const retry = await supabase.from("profiles").update(snakeUpdates).eq("id", id);
    error = retry.error;
  }
  if (error) { console.error("updateAlumniProfile:", error.message); return; }

  // Keep in-memory and session cache in sync immediately
  if (memoryAlumniCache) {
    memoryAlumniCache = memoryAlumniCache.map((p) => (p.id === id ? { ...p, ...updates } : p));
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("rishikul_alumni_cache", JSON.stringify(memoryAlumniCache));
      } catch {}
    }
  }

  // Refresh session if this is the logged-in user
  const currentUser = getLoggedInAlumni();
  if (currentUser && currentUser.id === id) {
    setLoggedInAlumni({ ...currentUser, ...updates });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("alumni_updated"));
}

export async function markAlumnusAsDeceased(alumniId: string, dateOfDemise: string, tributeText?: string): Promise<void> {
  const alumnus = await getAlumniById(alumniId);
  if (!alumnus) return;

  await updateAlumniProfile(alumniId, {
    isDeceased: true,
    dateOfDemise,
    demiseTribute: tributeText || `In loving memory of ${alumnus.fullName}`,
    approvalStatus: "expired",
  });

  // Check if already in shradhanjali
  const { data: existing } = await supabase
    .from("shradhanjali")
    .select("id")
    .eq("alumni_id", alumniId)
    .maybeSingle();

  if (!existing) {
    const newRecord = {
      id: `shradhanjali-${Date.now()}`,
      alumni_id: alumnus.id,
      name: alumnus.fullName.startsWith("Late") ? alumnus.fullName : `Late ${alumnus.fullName}`,
      name_hindi: alumnus.fullNameHindi
        ? alumnus.fullNameHindi.startsWith("स्व.") ? alumnus.fullNameHindi : `स्व. ${alumnus.fullNameHindi}`
        : null,
      batch_year: alumnus.ugBatchYear || alumnus.pgBatchYear || 1980,
      degree: alumnus.ugDegree || alumnus.pgDegree || "BAMS",
      photo_url: alumnus.avatarUrl || "https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&auto=format&fit=crop",
      date_of_demise: dateOfDemise,
      tribute: tributeText || `अत्यंत दुःख के साथ सूचित किया जाता है कि हमारे वरिष्ठ साथी ${alumnus.fullName} का निधन ${dateOfDemise} को हो गया।`,
      condolences_count: 0,
      posted_by: "Association Executive Committee",
    };
    await supabase.from("shradhanjali").insert(newRecord);
    if (typeof window !== "undefined") window.dispatchEvent(new Event("shradhanjali_updated"));
  }
}

export async function toggleAlumniConnection(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return;

  // 1. Optimistically update in-memory cache and session immediately (<1ms)
  if (memoryAlumniCache) {
    memoryAlumniCache = memoryAlumniCache.map((p) => {
      if (p.id === fromId) {
        const cur = p.connectedAlumniIds || [];
        const next = cur.includes(toId) ? cur.filter((id) => id !== toId) : [...cur, toId];
        return { ...p, connectedAlumniIds: next };
      }
      if (p.id === toId) {
        const cur = p.connectedAlumniIds || [];
        const next = cur.includes(fromId) ? cur.filter((id) => id !== fromId) : [...cur, fromId];
        return { ...p, connectedAlumniIds: next };
      }
      return p;
    });

    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("rishikul_alumni_cache", JSON.stringify(memoryAlumniCache));
      } catch {}
    }
  }

  const currentUser = getLoggedInAlumni();
  if (currentUser && currentUser.id === fromId) {
    const cur = currentUser.connectedAlumniIds || [];
    const next = cur.includes(toId) ? cur.filter((id) => id !== toId) : [...cur, toId];
    setLoggedInAlumni({ ...currentUser, connectedAlumniIds: next });
  }

  // 2. Fetch both profiles in parallel
  const [fromProfile, toProfile] = await Promise.all([
    getAlumniById(fromId),
    getAlumniById(toId),
  ]);

  if (!fromProfile) return;

  const current = fromProfile.connectedAlumniIds || [];
  const isConn = current.includes(toId);
  const newConnections = isConn ? current.filter((id) => id !== toId) : [...current, toId];

  // 3. Update both profiles in parallel
  const updatePromises: Promise<any>[] = [
    updateAlumniProfile(fromId, { connectedAlumniIds: newConnections })
  ];

  if (toProfile) {
    const toCurrent = toProfile.connectedAlumniIds || [];
    const toIsConn = toCurrent.includes(fromId);
    const toNewConnections = toIsConn ? toCurrent.filter((id) => id !== fromId) : [...toCurrent, fromId];
    updatePromises.push(updateAlumniProfile(toId, { connectedAlumniIds: toNewConnections }));
  }

  await Promise.all(updatePromises);
}

// ---------------------------------------------------------------------------
// SESSION (localStorage only — small session data, not persistent DB)
// ---------------------------------------------------------------------------

const SESSION_KEY = "rishikul_session_v1";
const ADMIN_KEY = "rishikul_admin_v1";

export function getLoggedInAlumni(): AlumniProfile | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try { return JSON.parse(stored); } catch { return null; }
}

export function setLoggedInAlumni(user: AlumniProfile | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    // If admin is currently logged in, automatically log out admin when user logs in
    if (localStorage.getItem(ADMIN_KEY)) {
      localStorage.removeItem(ADMIN_KEY);
      window.dispatchEvent(new Event("admin_auth_changed"));
    }
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  window.dispatchEvent(new Event("user_auth_changed"));
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ADMIN_KEY) === "true";
}

export function setAdminAuthenticated(val: boolean) {
  if (typeof window === "undefined") return;
  if (val) {
    localStorage.setItem(ADMIN_KEY, "true");
    // If user is currently logged in, automatically log out user when admin logs in
    if (localStorage.getItem(SESSION_KEY)) {
      localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new Event("user_auth_changed"));
    }
  } else {
    localStorage.removeItem(ADMIN_KEY);
  }
  window.dispatchEvent(new Event("admin_auth_changed"));
}

export async function hashPassword(password: string): Promise<string> {
  if (!password) return "";
  try {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      const msgUint8 = new TextEncoder().encode(password);
      const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgUint8);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  } catch (e) {
    console.error("hashPassword error:", e);
  }
  return password;
}

export async function verifyAdminCredentials(username: string, passwordInput: string): Promise<boolean> {
  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password: passwordInput }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.session) {
        try {
          await supabase.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          });
        } catch (sessErr) {
          console.error("Error setting Supabase admin session:", sessErr);
        }
      }
      return Boolean(data.success);
    }
  } catch (e) {
    console.error("verifyAdminCredentials network error:", e);
  }
  return false;
}

// ---------------------------------------------------------------------------
// PASSWORD RESET REQUESTS
// ---------------------------------------------------------------------------

export async function getPasswordResetRequests(): Promise<PasswordResetRequest[]> {
  const { data, error } = await supabase
    .from("password_reset_requests")
    .select("*")
    .order("requested_at", { ascending: false });
  if (error) { console.error("getPasswordResetRequests:", error.message); return []; }
  return (data ?? []).map(rowToPasswordReset);
}

export async function addPasswordResetRequest(req: Omit<PasswordResetRequest, "id" | "requestedAt" | "status">): Promise<PasswordResetRequest> {
  const newReq = {
    id: `reset-${Date.now()}`,
    alumni_id: req.alumniId ?? null,
    full_name: req.fullName,
    username: req.username,
    mobile: req.mobile,
    email: req.email ?? null,
    status: "pending",
  };
  const { data, error } = await supabase.from("password_reset_requests").insert(newReq).select().single();
  if (error) throw new Error(error.message);
  return rowToPasswordReset(data as Record<string, unknown>);
}

export async function savePasswordResetRequests(list: PasswordResetRequest[]): Promise<void> {
  for (const req of list) {
    await supabase.from("password_reset_requests").upsert({
      id: req.id,
      alumni_id: req.alumniId ?? null,
      full_name: req.fullName,
      username: req.username,
      mobile: req.mobile,
      email: req.email ?? null,
      status: req.status,
      new_password_assigned: req.newPasswordAssigned ?? null,
    }, { onConflict: "id" });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("password_reset_updated"));
}

// ---------------------------------------------------------------------------
// LIFETIME ACHIEVERS
// ---------------------------------------------------------------------------

export async function getLifetimeAchievers(): Promise<LifetimeAchiever[]> {
  const { data, error } = await supabase
    .from("lifetime_achievers")
    .select("*")
    .order("order_index", { ascending: true });
  if (error) { console.error("getLifetimeAchievers:", error.message); return []; }
  return (data ?? []).map(rowToAchiever);
}

export async function saveLifetimeAchievers(list: LifetimeAchiever[]): Promise<void> {
  for (const a of list) {
    await supabase.from("lifetime_achievers").upsert({
      id: a.id,
      name: a.name,
      name_hindi: a.nameHindi ?? null,
      batch_year: a.batchYear,
      degree: a.degree,
      photo_url: a.photoUrl,
      title: a.title,
      citation: a.citation,
      awards: a.awards ?? [],
      current_role: a.currentRole,
      order_index: a.orderIndex ?? 0,
    }, { onConflict: "id" });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("achievers_updated"));
}

// ---------------------------------------------------------------------------
// SHRADHANJALI
// ---------------------------------------------------------------------------

export async function getShradhanjaliList(): Promise<ShradhanjaliRecord[]> {
  const { data, error } = await supabase
    .from("shradhanjali")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) { console.error("getShradhanjaliList:", error.message); return []; }
  return (data ?? []).map(rowToShradhanjali);
}

export async function saveShradhanjaliList(list: ShradhanjaliRecord[]): Promise<void> {
  for (const s of list) {
    await supabase.from("shradhanjali").upsert({
      id: s.id,
      alumni_id: s.alumniId ?? null,
      name: s.name,
      name_hindi: s.nameHindi ?? null,
      batch_year: s.batchYear,
      degree: s.degree,
      photo_url: s.photoUrl,
      date_of_demise: s.dateOfDemise,
      tribute: s.tribute,
      condolences_count: s.condolencesCount,
      posted_by: s.postedBy,
    }, { onConflict: "id" });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("shradhanjali_updated"));
}

export async function offerShradhanjaliFlower(shradhanjaliId: string, alumniId: string): Promise<{ alreadyOffered: boolean }> {
  // Check if already offered
  const { data: existing } = await supabase
    .from("shradhanjali_offerings")
    .select("id")
    .eq("shradhanjali_id", shradhanjaliId)
    .eq("alumni_id", alumniId)
    .maybeSingle();

  if (existing) return { alreadyOffered: true };

  // Insert offering
  await supabase.from("shradhanjali_offerings").insert({
    shradhanjali_id: shradhanjaliId,
    alumni_id: alumniId,
  });

  // Increment count
  await supabase.rpc("increment_condolences", { record_id: shradhanjaliId });

  return { alreadyOffered: false };
}

export async function getMyShradhanjaliOfferings(alumniId: string): Promise<string[]> {
  const { data } = await supabase
    .from("shradhanjali_offerings")
    .select("shradhanjali_id")
    .eq("alumni_id", alumniId);
  return (data ?? []).map((r: Record<string, unknown>) => r.shradhanjali_id as string);
}

// ---------------------------------------------------------------------------
// ACHIEVER NOMINATIONS
// ---------------------------------------------------------------------------

export async function getAchieverNominations(): Promise<AchieverNomination[]> {
  const { data, error } = await supabase
    .from("nominations")
    .select("*")
    .order("submitted_at", { ascending: false });
  if (error) { console.error("getAchieverNominations:", error.message); return []; }
  return (data ?? []).map(rowToNomination);
}

export async function saveAchieverNominations(list: AchieverNomination[]): Promise<void> {
  for (const n of list) {
    await supabase.from("nominations").upsert({
      id: n.id,
      nominee_name: n.nomineeName,
      nominee_name_hindi: n.nomineeNameHindi ?? null,
      nominee_id: n.nomineeId ?? null,
      nominee_batch_year: n.nomineeBatchYear ?? null,
      nominee_degree: n.nomineeDegree ?? null,
      nominee_photo_url: n.nomineePhotoUrl ?? null,
      nominee_workplace: n.nomineeWorkplace ?? null,
      nominee_city: n.nomineeCity ?? null,
      achievement_title: n.achievementTitle,
      citation: n.citation,
      awards: n.awards ?? [],
      nominator_id: n.nominatorId,
      nominator_name: n.nominatorName,
      status: n.status,
      admin_remarks: n.adminRemarks ?? null,
    }, { onConflict: "id" });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("nominations_updated"));
}

export async function submitAchieverNomination(nom: Omit<AchieverNomination, "id" | "submittedAt" | "status">): Promise<AchieverNomination> {
  const row = {
    id: `nom-${Date.now()}`,
    nominee_name: nom.nomineeName,
    nominee_name_hindi: nom.nomineeNameHindi ?? null,
    nominee_id: nom.nomineeId ?? null,
    nominee_batch_year: nom.nomineeBatchYear ?? null,
    nominee_degree: nom.nomineeDegree ?? null,
    nominee_photo_url: nom.nomineePhotoUrl ?? null,
    nominee_workplace: nom.nomineeWorkplace ?? null,
    nominee_city: nom.nomineeCity ?? null,
    achievement_title: nom.achievementTitle,
    citation: nom.citation,
    awards: nom.awards ?? [],
    nominator_id: nom.nominatorId,
    nominator_name: nom.nominatorName,
    status: "pending",
  };
  const { data, error } = await supabase.from("nominations").insert(row).select().single();
  if (error) throw new Error(error.message);
  if (typeof window !== "undefined") window.dispatchEvent(new Event("nominations_updated"));
  return rowToNomination(data as Record<string, unknown>);
}

export async function approveAchieverNomination(nominationId: string, adminRemarks?: string): Promise<void> {
  // Get nomination
  const { data: nomRow } = await supabase.from("nominations").select("*").eq("id", nominationId).single();
  if (!nomRow) return;
  const nom = rowToNomination(nomRow as Record<string, unknown>);

  // Update status
  await supabase.from("nominations").update({ status: "approved", admin_remarks: adminRemarks ?? null }).eq("id", nominationId);

  // Add to lifetime_achievers
  const { data: existingAchievers } = await supabase.from("lifetime_achievers").select("order_index").order("order_index", { ascending: false }).limit(1);
  const maxOrder = (existingAchievers?.[0] as Record<string, unknown> | undefined)?.order_index as number | undefined ?? 0;

  await supabase.from("lifetime_achievers").insert({
    id: `achiever-${Date.now()}`,
    name: nom.nomineeName,
    name_hindi: nom.nomineeNameHindi ?? null,
    batch_year: nom.nomineeBatchYear || 1980,
    degree: nom.nomineeDegree || "BAMS",
    photo_url: nom.nomineePhotoUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop",
    title: nom.achievementTitle,
    citation: nom.citation,
    awards: nom.awards ?? [],
    current_role: nom.nomineeWorkplace ? `${nom.nomineeWorkplace}${nom.nomineeCity ? `, ${nom.nomineeCity}` : ""}` : "Distinguished Rishikul Alumnus",
    order_index: (maxOrder as number) + 1,
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("nominations_updated"));
    window.dispatchEvent(new Event("achievers_updated"));
  }
}

export async function rejectAchieverNomination(nominationId: string, adminRemarks?: string): Promise<void> {
  await supabase.from("nominations").update({ status: "rejected", admin_remarks: adminRemarks ?? null }).eq("id", nominationId);
  if (typeof window !== "undefined") window.dispatchEvent(new Event("nominations_updated"));
}

// ---------------------------------------------------------------------------
// COMMUNITY ACHIEVEMENTS
// ---------------------------------------------------------------------------

export async function getCommunityAchievements(): Promise<CommunityAchievement[]> {
  const { data, error } = await supabase
    .from("community_achievements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) { console.error("getCommunityAchievements:", error.message); return []; }
  return (data ?? []).map(rowToCommunityAchievement);
}

export async function addCommunityAchievement(item: Omit<CommunityAchievement, "id" | "datePosted" | "likesCount">): Promise<CommunityAchievement> {
  const row = {
    id: `achieve-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    alumni_id: item.alumniId,
    alumni_name: item.alumniName,
    alumni_batch: item.alumniBatch ?? null,
    alumni_city: item.alumniCity ?? null,
    alumni_avatar: item.alumniAvatar ?? null,
    title: item.title,
    category: item.category,
    details: item.details,
    likes_count: 0,
  };
  const { data, error } = await supabase.from("community_achievements").insert(row).select().single();
  if (error) throw new Error(error.message);
  if (typeof window !== "undefined") window.dispatchEvent(new Event("achievements_updated"));
  return rowToCommunityAchievement(data as Record<string, unknown>);
}

export async function saveCommunityAchievements(list: CommunityAchievement[]): Promise<void> {
  for (const a of list) {
    await supabase.from("community_achievements").upsert({
      id: a.id,
      alumni_id: a.alumniId,
      alumni_name: a.alumniName,
      alumni_batch: a.alumniBatch ?? null,
      alumni_city: a.alumniCity ?? null,
      alumni_avatar: a.alumniAvatar ?? null,
      title: a.title,
      category: a.category,
      details: a.details,
      date_posted: a.datePosted,
      likes_count: a.likesCount,
    }, { onConflict: "id" });
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("achievements_updated"));
}

// ---------------------------------------------------------------------------
// EVENTS (Supabase PostgreSQL "events" table)
// ---------------------------------------------------------------------------

function rowToEvent(row: Record<string, unknown>): AssociationEvent {
  return {
    id: row.id as string,
    title: row.title as string,
    titleHindi: row.title_hindi as string | undefined,
    slug: row.slug as string,
    eventType: row.event_type as AssociationEvent["eventType"],
    date: row.event_date as string,
    time: row.time as string,
    venue: row.venue as string,
    city: row.city as string,
    isOnline: Boolean(row.is_online),
    registrationOpen: Boolean(row.registration_open),
    registrationFee: (row.registration_fee as string) || "Free",
    description: (row.description as string) || "",
    chiefGuest: row.chief_guest as string | undefined,
    bannerUrl: (row.banner_url as string) || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop",
    attendeesCount: (row.attendees_count as number) || 0,
  };
}

function eventToRow(event: AssociationEvent): Record<string, unknown> {
  return {
    id: event.id,
    title: event.title,
    title_hindi: event.titleHindi ?? null,
    slug: event.slug,
    event_type: event.eventType,
    event_date: event.date,
    time: event.time,
    venue: event.venue,
    city: event.city,
    is_online: event.isOnline,
    registration_open: event.registrationOpen,
    registration_fee: event.registrationFee,
    description: event.description,
    chief_guest: event.chiefGuest ?? null,
    banner_url: event.bannerUrl,
    attendees_count: event.attendeesCount ?? 0,
  };
}

export async function getEvents(): Promise<AssociationEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getEvents error:", error.message);
    return [];
  }
  return (data ?? []).map(rowToEvent);
}

export async function addEvent(
  event: Omit<AssociationEvent, "id" | "slug" | "attendeesCount">
): Promise<AssociationEvent> {
  const newId = `event-${Date.now()}`;
  const slug = `${event.title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")}-${Date.now().toString().slice(-4)}`;

  const newEvent: AssociationEvent = {
    ...event,
    id: newId,
    slug: slug || newId,
    attendeesCount: 0,
  };

  const { error } = await supabase.from("events").insert(eventToRow(newEvent));
  if (error) {
    console.error("addEvent error:", error.message);
    throw new Error(error.message);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("events_updated"));
  }
  return newEvent;
}

// ---------------------------------------------------------------------------
// COMMUNITY SHOWCASE & GALLERY (Supabase "community_posts")
// ---------------------------------------------------------------------------

function rowToCommunityPost(row: Record<string, unknown>): CommunityPost {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    authorName: row.author_name as string,
    authorAvatar: row.author_avatar as string | undefined,
    authorBatch: row.author_batch as string | undefined,
    title: row.title as string,
    description: (row.description as string) || "",
    contentType: (row.content_type as CommunityPost["contentType"]) || "photo",
    category: (row.category as string) || "Photos",
    fileUrl: row.file_url as string | undefined,
    thumbnailUrl: row.thumbnail_url as string | undefined,
    externalUrl: row.external_url as string | undefined,
    fileName: row.file_name as string | undefined,
    mimeType: row.mime_type as string | undefined,
    fileSize: row.file_size ? Number(row.file_size) : undefined,
    relatedBatch: row.related_batch as string | undefined,
    tags: (row.tags as string[]) || [],
    isPinned: Boolean(row.is_pinned),
    pinOrder: row.pin_order ? Number(row.pin_order) : 0,
    pinnedAt: row.pinned_at as string | undefined,
    pinnedBy: row.pinned_by as string | undefined,
    isHidden: Boolean(row.is_hidden),
    cloudinaryPublicId: row.cloudinary_public_id as string | undefined,
    likesCount: Number(row.likes_count) || 0,
    reportsCount: Number(row.reports_count) || 0,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

function communityPostToRow(post: Omit<CommunityPost, "createdAt" | "updatedAt" | "likesCount" | "reportsCount">): Record<string, unknown> {
  return {
    id: post.id,
    user_id: post.userId,
    author_name: post.authorName,
    author_avatar: post.authorAvatar ?? null,
    author_batch: post.authorBatch ?? null,
    title: post.title,
    description: post.description ?? null,
    content_type: post.contentType,
    category: post.category,
    file_url: post.fileUrl ?? null,
    thumbnail_url: post.thumbnailUrl ?? null,
    cloudinary_public_id: post.cloudinaryPublicId ?? null,
    external_url: post.externalUrl ?? null,
    file_name: post.fileName ?? null,
    mime_type: post.mimeType ?? null,
    file_size: post.fileSize ?? null,
    related_batch: post.relatedBatch ?? null,
    tags: post.tags ?? [],
    is_pinned: post.isPinned ?? false,
    pin_order: post.pinOrder ?? 0,
    pinned_at: post.pinnedAt ?? null,
    pinned_by: post.pinnedBy ?? null,
    is_hidden: post.isHidden ?? false,
  };
}

let memoryPostsCache: CommunityPost[] | null = null;
let lastPostsFetchTime = 0;
const POSTS_CACHE_TTL_MS = 60 * 1000;

export function invalidatePostsCache() {
  memoryPostsCache = null;
  lastPostsFetchTime = 0;
}

export async function getCommunityPosts(options?: {
  category?: string;
  userId?: string;
  authorId?: string;
  includeHidden?: boolean;
}): Promise<CommunityPost[]> {
  const isDefaultQuery = !options || Object.keys(options).length === 0 || (options.category === "All" && !options.userId && !options.authorId && !options.includeHidden);
  const now = Date.now();

  if (isDefaultQuery && memoryPostsCache && memoryPostsCache.length > 0 && (now - lastPostsFetchTime < POSTS_CACHE_TTL_MS)) {
    return memoryPostsCache;
  }

  let query = supabase
    .from("community_posts")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("pin_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (!options?.includeHidden) {
    query = query.eq("is_hidden", false);
  }

  if (options?.category && options.category !== "All") {
    query = query.eq("category", options.category);
  }

  const filterUser = options?.userId || options?.authorId;
  if (filterUser) {
    query = query.eq("user_id", filterUser);
  }

  const { data, error } = await query;
  if (error) {
    console.error("getCommunityPosts error:", error.message);
    return memoryPostsCache || [];
  }
  const posts = (data ?? []).map(rowToCommunityPost);
  if (isDefaultQuery) {
    memoryPostsCache = posts;
    lastPostsFetchTime = now;
  }
  return posts;
}

export async function createCommunityPost(
  post: Omit<
    CommunityPost,
    "id" | "createdAt" | "updatedAt" | "isPinned" | "pinOrder" | "isHidden" | "likesCount" | "reportsCount"
  >
): Promise<CommunityPost> {
  const newId = `post-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const now = new Date().toISOString();

  const fullPost: CommunityPost = {
    ...post,
    id: newId,
    isPinned: false,
    pinOrder: 0,
    isHidden: false,
    likesCount: 0,
    reportsCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const row = communityPostToRow(fullPost);
  const { error } = await supabase.from("community_posts").insert(row);
  if (error) {
    console.error("createCommunityPost error:", error.message);
    throw new Error(error.message);
  }

  if (memoryPostsCache) {
    memoryPostsCache = [fullPost, ...memoryPostsCache];
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("community_posts_updated"));
  }
  return fullPost;
}

export async function updateCommunityPost(
  id: string,
  updates: Partial<CommunityPost>
): Promise<void> {
  const snakeUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (updates.title !== undefined) snakeUpdates.title = updates.title;
  if (updates.description !== undefined) snakeUpdates.description = updates.description;
  if (updates.category !== undefined) snakeUpdates.category = updates.category;
  if (updates.contentType !== undefined) snakeUpdates.content_type = updates.contentType;
  if (updates.externalUrl !== undefined) snakeUpdates.external_url = updates.externalUrl;
  if (updates.fileUrl !== undefined) snakeUpdates.file_url = updates.fileUrl;
  if (updates.thumbnailUrl !== undefined) snakeUpdates.thumbnail_url = updates.thumbnailUrl;
  if (updates.cloudinaryPublicId !== undefined) snakeUpdates.cloudinary_public_id = updates.cloudinaryPublicId;
  if (updates.tags !== undefined) snakeUpdates.tags = updates.tags;
  if (updates.relatedBatch !== undefined) snakeUpdates.related_batch = updates.relatedBatch;
  if (updates.isPinned !== undefined) snakeUpdates.is_pinned = updates.isPinned;
  if (updates.pinOrder !== undefined) snakeUpdates.pin_order = updates.pinOrder;
  if (updates.pinnedAt !== undefined) snakeUpdates.pinned_at = updates.pinnedAt;
  if (updates.pinnedBy !== undefined) snakeUpdates.pinned_by = updates.pinnedBy;
  if (updates.isHidden !== undefined) snakeUpdates.is_hidden = updates.isHidden;

  const { error } = await supabase.from("community_posts").update(snakeUpdates).eq("id", id);
  if (error) {
    console.error("updateCommunityPost error:", error.message);
    throw new Error(error.message);
  }

  if (memoryPostsCache) {
    memoryPostsCache = memoryPostsCache.map((p) => (p.id === id ? { ...p, ...updates } : p));
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("community_posts_updated"));
  }
}

export async function deleteCommunityPost(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from("community_posts").delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (memoryPostsCache) {
      memoryPostsCache = memoryPostsCache.filter((p) => p.id !== id);
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("community_posts_updated"));
    }
    return { success: true };
  } catch (err: any) {
    console.error("deleteCommunityPost error:", err.message);
    return { success: false, error: err.message };
  }
}

export async function pinCommunityPost(
  id: string,
  pinOrder: number = 1,
  adminName: string = "Association Admin"
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateCommunityPost(id, {
      isPinned: true,
      pinOrder,
      pinnedAt: new Date().toISOString(),
      pinnedBy: adminName,
    });
    return { success: true };
  } catch (err: any) {
    console.error("pinCommunityPost error:", err.message);
    return { success: false, error: err.message };
  }
}

export async function unpinCommunityPost(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await updateCommunityPost(id, {
      isPinned: false,
      pinOrder: 0,
      pinnedAt: undefined,
      pinnedBy: undefined,
    });
    return { success: true };
  } catch (err: any) {
    console.error("unpinCommunityPost error:", err.message);
    return { success: false, error: err.message };
  }
}

export async function hideCommunityPost(
  id: string,
  isHidden: boolean = true
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateCommunityPost(id, { isHidden });
    return { success: true };
  } catch (err: any) {
    console.error("hideCommunityPost error:", err.message);
    return { success: false, error: err.message };
  }
}

// Likes
export async function toggleCommunityPostLike(
  postId: string,
  userId: string,
  actorProfile?: AlumniProfile | null
): Promise<{ liked: boolean; likesCount: number }> {
  const { data: existing } = await supabase
    .from("community_post_likes")
    .select("id")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  memoryPostLikesCache = null;
  if (existing) {
    // Unlike
    await supabase.from("community_post_likes").delete().eq("post_id", postId).eq("user_id", userId);
    // Decrement
    const { data: post } = await supabase.from("community_posts").select("likes_count").eq("id", postId).single();
    const newCount = Math.max(0, ((post?.likes_count as number) || 1) - 1);
    await supabase.from("community_posts").update({ likes_count: newCount }).eq("id", postId);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("community_post_likes_updated", { detail: { postId, userId, liked: false, likesCount: newCount } }));
    }
    return { liked: false, likesCount: newCount };
  } else {
    // Like
    await supabase.from("community_post_likes").insert({ post_id: postId, user_id: userId });
    const { data: post } = await supabase.from("community_posts").select("likes_count, user_id, title").eq("id", postId).single();
    const newCount = ((post?.likes_count as number) || 0) + 1;
    await supabase.from("community_posts").update({ likes_count: newCount }).eq("id", postId);

    // Send notification to author if author is not the liker
    const postAuthorId = post?.user_id as string | undefined;
    if (postAuthorId && postAuthorId !== userId) {
      const actorName = actorProfile?.fullName || "एक साथी एलुमनाई";
      const postTitle = (post?.title as string) || "आपकी पोस्ट";
      await createNotification({
        userId: postAuthorId,
        actorId: userId,
        actorName,
        actorAvatar: actorProfile?.avatarUrl,
        type: "post_like",
        title: "नई पोस्ट लाइक ❤️",
        message: `${actorName} ने आपकी पोस्ट "${postTitle}" को लाइक किया है।`,
        link: "/feed",
      });
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("community_post_likes_updated", { detail: { postId, userId, liked: true, likesCount: newCount } }));
    }
    return { liked: true, likesCount: newCount };
  }
}

let memoryPostLikesCache: { postId: string; userId: string; createdAt: string }[] | null = null;
let lastPostLikesFetchTime = 0;
let inFlightPostLikesPromise: Promise<{ postId: string; userId: string; createdAt: string }[]> | null = null;

export async function getAllPostLikes(forceFresh = false): Promise<{ postId: string; userId: string; createdAt: string }[]> {
  const now = Date.now();
  if (!forceFresh && memoryPostLikesCache && (now - lastPostLikesFetchTime < 30000)) {
    return memoryPostLikesCache;
  }
  if (!forceFresh && inFlightPostLikesPromise) {
    return inFlightPostLikesPromise;
  }

  inFlightPostLikesPromise = (async () => {
    try {
      const { data, error } = await supabase
        .from("community_post_likes")
        .select("post_id, user_id, created_at");
      if (!error && data) {
        const mapped = data.map((r: any) => ({
          postId: r.post_id as string,
          userId: r.user_id as string,
          createdAt: r.created_at as string,
        }));
        memoryPostLikesCache = mapped;
        lastPostLikesFetchTime = Date.now();
        return mapped;
      }
    } catch (err) {
      console.error("getAllPostLikes error:", err);
    } finally {
      inFlightPostLikesPromise = null;
    }
    return memoryPostLikesCache || [];
  })();

  return inFlightPostLikesPromise;
}

export async function getMyLikedPostIds(userId: string): Promise<string[]> {
  if (!userId) return [];
  const { data } = await supabase
    .from("community_post_likes")
    .select("post_id")
    .eq("user_id", userId);
  return (data ?? []).map((r: Record<string, unknown>) => r.post_id as string);
}

// Reports
export async function reportCommunityPost(report: {
  postId: string;
  postTitle?: string;
  reporterId: string;
  reporterName: string;
  reason: CommunityPostReport["reason"];
  details?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const newId = `report-${Date.now()}`;
    const row = {
      id: newId,
      post_id: report.postId,
      reporter_id: report.reporterId,
      reporter_name: report.reporterName,
      reason: report.reason,
      details: report.details ?? null,
      status: "pending",
    };

    const { error } = await supabase.from("community_post_reports").insert(row);
    if (error) throw new Error(error.message);

    // Increment report count on post
    const { data: post } = await supabase.from("community_posts").select("reports_count").eq("id", report.postId).single();
    const currentReports = (post?.reports_count as number) || 0;
    await supabase.from("community_posts").update({ reports_count: currentReports + 1 }).eq("id", report.postId);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("post_reported"));
    }
    return { success: true };
  } catch (err: any) {
    console.error("reportCommunityPost error:", err.message);
    return { success: false, error: err.message };
  }
}

export async function getCommunityPostReports(): Promise<CommunityPostReport[]> {
  const { data, error } = await supabase
    .from("community_post_reports")
    .select(`
      id,
      post_id,
      reporter_id,
      reporter_name,
      reason,
      details,
      status,
      created_at,
      community_posts (
        title
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getCommunityPostReports error:", error.message);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id as string,
    postId: row.post_id as string,
    postTitle: row.community_posts?.title || "Post",
    reporterId: row.reporter_id as string,
    reporterName: row.reporter_name as string,
    reason: row.reason as CommunityPostReport["reason"],
    details: row.details as string | undefined,
    status: row.status as CommunityPostReport["status"],
    createdAt: row.created_at as string,
  }));
}

export async function reviewCommunityPostReport(
  reportId: string,
  status: "reviewed" | "dismissed",
  hidePostId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from("community_post_reports")
      .update({ status })
      .eq("id", reportId);
    if (error) throw new Error(error.message);

    if (hidePostId && status === "reviewed") {
      await hideCommunityPost(hidePostId, true);
    }
    return { success: true };
  } catch (err: any) {
    console.error("reviewCommunityPostReport error:", err.message);
    return { success: false, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// Lifetime Membership Settings & Payment Submission Management
// ---------------------------------------------------------------------------

export interface LifetimeMembershipSettings {
  lifetimeFee: number;
  upiId: string;
  qrImageUrl: string;
  contactPersonName: string;
  contactMobile: string;
  whatsappNumber: string;
  accountName: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
}

export const DEFAULT_MEMBERSHIP_SETTINGS: LifetimeMembershipSettings = {
  lifetimeFee: 3100,
  upiId: "0274060820260000@cbin",
  qrImageUrl: "/images/rishikul-upi-qr.png",
  contactPersonName: "Prof. Vineet Kumar Agnihotri",
  contactMobile: "9897284154",
  whatsappNumber: "9897284154",
  accountName: "RISHIKUL SNATAK AVAM SNATKOTAR ASSOCIATION",
  bankName: "Central Bank of India",
  accountNumber: "XXXXXXXXXXXX",
  ifscCode: "CBIN0280274"
};

export interface MembershipPaymentSubmission {
  id: string;
  alumniId?: string;
  fullName: string;
  mobile: string;
  email?: string;
  membershipType: "Life Member";
  amount: number;
  transactionReference: string;
  paymentDate: string;
  screenshotUrl?: string;
  status: "pending" | "approved" | "rejected";
  adminRemarks?: string;
  submittedAt: string;
}

const SETTINGS_STORAGE_KEY = "rishikul_lifetime_settings_v1";

export function getMembershipSettings(): LifetimeMembershipSettings {
  if (typeof window === "undefined") return DEFAULT_MEMBERSHIP_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_MEMBERSHIP_SETTINGS;
    return { ...DEFAULT_MEMBERSHIP_SETTINGS, ...JSON.parse(raw) };
  } catch (e) {
    return DEFAULT_MEMBERSHIP_SETTINGS;
  }
}

export function updateMembershipSettings(settings: Partial<LifetimeMembershipSettings>): LifetimeMembershipSettings {
  const current = getMembershipSettings();
  const updated = { ...current, ...settings };
  if (typeof window !== "undefined") {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("membership_settings_updated"));
  }
  return updated;
}

export async function getMembershipPayments(): Promise<MembershipPaymentSubmission[]> {
  try {
    const { data, error } = await supabase
      .from("membership_payments")
      .select("*")
      .order("submitted_at", { ascending: false });

    if (!error && data) {
      return data.map((r: any) => ({
        id: r.id,
        alumniId: r.alumni_id,
        fullName: r.full_name,
        mobile: r.mobile,
        email: r.email,
        membershipType: r.membership_type || "Life Member",
        amount: Number(r.amount) || 5000,
        transactionReference: r.transaction_reference,
        paymentDate: r.payment_date,
        screenshotUrl: r.screenshot_url,
        status: r.status,
        adminRemarks: r.admin_remarks,
        submittedAt: r.submitted_at,
      }));
    }
  } catch (err) {
    console.error("getMembershipPayments error:", err);
  }
  return [];
}

export async function submitMembershipPayment(
  payment: Omit<MembershipPaymentSubmission, "id" | "submittedAt" | "status">
): Promise<MembershipPaymentSubmission> {
  const newSubmission: MembershipPaymentSubmission = {
    ...payment,
    id: `pay-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    submittedAt: new Date().toISOString(),
    status: "pending",
  };

  try {
    const { error } = await supabase.from("membership_payments").insert({
      id: newSubmission.id,
      alumni_id: newSubmission.alumniId ?? null,
      full_name: newSubmission.fullName,
      mobile: newSubmission.mobile,
      email: newSubmission.email ?? null,
      membership_type: newSubmission.membershipType,
      amount: newSubmission.amount,
      transaction_reference: newSubmission.transactionReference,
      payment_date: newSubmission.paymentDate,
      screenshot_url: newSubmission.screenshotUrl ?? null,
      status: newSubmission.status,
      admin_remarks: null,
      submitted_at: newSubmission.submittedAt,
    });
    if (error) {
      console.error("submitMembershipPayment Supabase insert error:", error.message);
    }
  } catch (err) {
    console.error("submitMembershipPayment error:", err);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("membership_payments_updated"));
  }
  return newSubmission;
}

export async function reviewMembershipPayment(
  paymentId: string,
  decision: "approved" | "rejected",
  adminRemarks?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const remarks =
      adminRemarks ||
      (decision === "approved"
        ? "Verified and upgraded to Life Member"
        : "Payment verification declined");

    const { error } = await supabase
      .from("membership_payments")
      .update({
        status: decision,
        admin_remarks: remarks,
      })
      .eq("id", paymentId);

    if (error) {
      console.error("reviewMembershipPayment error:", error.message);
      return { success: false, error: error.message };
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("membership_payments_updated"));
    }

    if (decision === "approved") {
      const { data: payment } = await supabase
        .from("membership_payments")
        .select("*")
        .eq("id", paymentId)
        .single();

      if (payment) {
        const allAlumni = await getAlumniList();
        let targetAlumnus = payment.alumni_id
          ? allAlumni.find((a) => a.id === payment.alumni_id)
          : null;

        if (!targetAlumnus && payment.mobile) {
          targetAlumnus = allAlumni.find(
            (a) => a.mobile.replace(/\D/g, "") === payment.mobile.replace(/\D/g, "")
          );
        }

        if (targetAlumnus) {
          await updateAlumniProfile(targetAlumnus.id, {
            membershipTier: "Life Member",
            isVerified: true,
            approvalStatus: "approved",
          });
        }
      }
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to review payment." };
  }
}

// ===========================================================================
// Community Feed Additions: Comments, Notifications, Connections, Text Posts
// ===========================================================================

// 1. Post Comments (100% Supabase)
export async function getPostComments(postId: string): Promise<PostComment[]> {
  try {
    const { data, error } = await supabase
      .from("community_post_comments")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });

    if (!error && data) {
      return data.map((r: any) => ({
        id: r.id,
        postId: r.post_id,
        userId: r.user_id,
        authorName: r.author_name,
        authorAvatar: r.author_avatar,
        authorBatch: r.author_batch,
        content: r.content,
        createdAt: r.created_at,
      }));
    }
  } catch (err) {
    console.error("getPostComments error:", err);
  }
  return [];
}

export async function addPostComment(
  postId: string,
  comment: Omit<PostComment, "id" | "createdAt">
): Promise<PostComment> {
  const newComment: PostComment = {
    ...comment,
    id: "cmt_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    createdAt: new Date().toISOString(),
  };

  try {
    const { error } = await supabase.from("community_post_comments").insert({
      id: newComment.id,
      post_id: postId,
      user_id: comment.userId,
      author_name: comment.authorName,
      author_avatar: comment.authorAvatar,
      author_batch: comment.authorBatch,
      content: comment.content,
      created_at: newComment.createdAt,
    });
    if (error) {
      console.warn("Supabase post_comments insert warning:", error.message);
    }
  } catch (err) {
    console.error("addPostComment error:", err);
  }

  return newComment;
}

export async function deletePostComment(commentId: string, userId: string): Promise<boolean> {
  try {
    const { error } = await supabase.from("community_post_comments").delete().eq("id", commentId);
    if (error) {
      console.error("deletePostComment error:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("deletePostComment error:", err);
    return false;
  }
}

// 2. Notifications (100% Supabase)
export async function getNotifications(userId: string): Promise<NotificationItem[]> {
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data.map((r: any) => ({
        id: r.id,
        userId: r.user_id,
        actorId: r.actor_id,
        actorName: r.actor_name,
        actorAvatar: r.actor_avatar,
        type: r.type,
        title: r.title,
        message: r.message,
        link: r.link,
        isRead: r.is_read,
        createdAt: r.created_at,
      }));
    }
  } catch (err) {
    console.error("getNotifications error:", err);
  }
  return [];
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await supabase.from("notifications").update({ is_read: true }).eq("id", notificationId);
  } catch (err) {
    console.error("markNotificationRead error:", err);
  }
}

export async function createNotification(
  item: Omit<NotificationItem, "id" | "createdAt" | "isRead">
): Promise<NotificationItem> {
  const newNotif: NotificationItem = {
    ...item,
    id: "notif_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  try {
    await supabase.from("notifications").insert({
      id: newNotif.id,
      user_id: item.userId,
      actor_id: item.actorId,
      actor_name: item.actorName,
      actor_avatar: item.actorAvatar,
      type: item.type,
      title: item.title,
      message: item.message,
      link: item.link,
      is_read: false,
      created_at: newNotif.createdAt,
    });
  } catch (err) {
    console.error("createNotification error:", err);
  }

  return newNotif;
}

// 3. Connections & Requests
export async function establishAlumniConnection(fromId: string, toId: string): Promise<void> {
  if (!fromId || !toId || fromId === toId) return;

  // 1. In-memory cache & sessionStorage
  if (memoryAlumniCache) {
    memoryAlumniCache = memoryAlumniCache.map((p) => {
      if (p.id === fromId) {
        const cur = p.connectedAlumniIds || [];
        const next = cur.includes(toId) ? cur : [...cur, toId];
        return { ...p, connectedAlumniIds: next };
      }
      if (p.id === toId) {
        const cur = p.connectedAlumniIds || [];
        const next = cur.includes(fromId) ? cur : [...cur, fromId];
        return { ...p, connectedAlumniIds: next };
      }
      return p;
    });

    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("rishikul_alumni_cache", JSON.stringify(memoryAlumniCache));
      } catch {}
    }
  }

  const currentUser = getLoggedInAlumni();
  if (currentUser && currentUser.id === fromId) {
    const cur = currentUser.connectedAlumniIds || [];
    const next = cur.includes(toId) ? cur : [...cur, toId];
    setLoggedInAlumni({ ...currentUser, connectedAlumniIds: next });
  }

  // 2. Fetch both profiles and update in parallel
  const [fromProfile, toProfile] = await Promise.all([
    getAlumniById(fromId),
    getAlumniById(toId),
  ]);

  if (!fromProfile) return;

  const current = fromProfile.connectedAlumniIds || [];
  const newConnections = current.includes(toId) ? current : [...current, toId];

  const updatePromises: Promise<any>[] = [
    updateAlumniProfile(fromId, { connectedAlumniIds: newConnections })
  ];

  if (toProfile) {
    const toCurrent = toProfile.connectedAlumniIds || [];
    const toNewConnections = toCurrent.includes(fromId) ? toCurrent : [...toCurrent, fromId];
    updatePromises.push(updateAlumniProfile(toId, { connectedAlumniIds: toNewConnections }));
  }

  await Promise.all(updatePromises);
}

export async function sendConnectionRequest(senderId: string, receiverId: string): Promise<boolean> {
  if (!senderId || !receiverId || senderId === receiverId) return false;

  const newReqId = "req_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7);
  const now = new Date().toISOString();

  try {
    const allAlumni = await getAlumniList();
    const sender = allAlumni.find((a) => a.id === senderId);

    const { error } = await supabase.from("community_posts").insert({
      id: newReqId,
      user_id: senderId,
      author_name: sender?.fullName || "Alumni",
      description: receiverId,
      title: "pending",
      content_type: "connection_request",
      category: "System",
      is_hidden: true,
      created_at: now,
    });

    if (error) {
      console.error("sendConnectionRequest supabase error:", error);
      return false;
    }

    // Also create a notification for receiver
    if (sender) {
      await createNotification({
        userId: receiverId,
        actorId: senderId,
        actorName: sender.fullName,
        actorAvatar: sender.avatarUrl,
        type: "connection_request",
        title: "नई कनेक्शन रिक्वेस्ट",
        message: `${sender.fullName} ने आपको कनेक्शन रिक्वेस्ट भेजी है। स्वीकृति के बाद आप आपस में चैट व WhatsApp से जुड़ सकते हैं।`,
        link: `/directory?id=${senderId}`,
      });
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("connection_requests_updated"));
    }

    return true;
  } catch (err) {
    console.error("sendConnectionRequest error:", err);
    return false;
  }
}

export async function cancelConnectionRequest(senderId: string, receiverId: string): Promise<boolean> {
  try {
    // 1. Remove connection request record
    await supabase
      .from("community_posts")
      .delete()
      .eq("content_type", "connection_request")
      .eq("user_id", senderId)
      .eq("description", receiverId)
      .eq("title", "pending");

    // 2. Also clean up any unread notification created for this request
    await supabase
      .from("notifications")
      .delete()
      .eq("user_id", receiverId)
      .eq("actor_id", senderId)
      .eq("type", "connection_request");

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("connection_requests_updated"));
    }
    return true;
  } catch (err) {
    console.error("cancelConnectionRequest error:", err);
    return false;
  }
}

export async function acceptConnectionRequest(senderId: string, receiverId: string): Promise<boolean> {
  // 1. Establish mutual connection in both profiles (updates Supabase profiles.connected_alumni_ids)
  await establishAlumniConnection(senderId, receiverId);

  try {
    // 2. Mark as accepted in community_posts
    await supabase
      .from("community_posts")
      .update({ title: "accepted" })
      .eq("content_type", "connection_request")
      .eq("user_id", senderId)
      .eq("description", receiverId);

    // 3. Notify sender that request was accepted
    const allAlumni = await getAlumniList();
    const receiver = allAlumni.find((a) => a.id === receiverId);
    if (receiver) {
      await createNotification({
        userId: senderId,
        actorId: receiverId,
        actorName: receiver.fullName,
        actorAvatar: receiver.avatarUrl,
        type: "connection_accepted",
        title: "कनेक्शन स्वीकृत ✓",
        message: `${receiver.fullName} ने आपकी कनेक्शन रिक्वेस्ट स्वीकार कर ली है! अब आप WhatsApp व अन्य माध्यमों से सीधे जुड़ सकते हैं।`,
        link: `/directory?id=${receiverId}`,
      });
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("connection_requests_updated"));
      window.dispatchEvent(new Event("alumni_updated"));
    }

    return true;
  } catch (err) {
    console.error("acceptConnectionRequest error:", err);
    return false;
  }
}

export async function rejectConnectionRequest(senderId: string, receiverId: string): Promise<boolean> {
  try {
    await supabase
      .from("community_posts")
      .delete()
      .eq("content_type", "connection_request")
      .eq("user_id", senderId)
      .eq("description", receiverId);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("connection_requests_updated"));
    }
    return true;
  } catch (err) {
    console.error("rejectConnectionRequest error:", err);
    return false;
  }
}

export async function getIncomingConnectionRequests(userId: string): Promise<ConnectionRequestItem[]> {
  try {
    // 1. First fetch users that current user has already sent a pending request to
    const { data: sentData } = await supabase
      .from("community_posts")
      .select("description")
      .eq("content_type", "connection_request")
      .eq("user_id", userId)
      .eq("title", "pending");

    const sentTargetSet = new Set((sentData || []).map((r: any) => r.description as string));

    // 2. Fetch requests sent TO this user (strictly receiver is userId, sender is someone else)
    const { data, error } = await supabase
      .from("community_posts")
      .select("*")
      .eq("content_type", "connection_request")
      .eq("description", userId)
      .neq("user_id", userId)
      .eq("title", "pending")
      .order("created_at", { ascending: false });

    if (!error && data) {
      const allAlumni = await getAlumniList();
      // Ensure:
      // - Not sent by self
      // - Target of incoming request is this user
      // - If current user has sent a request to this person, do not display in incoming
      return data
        .filter((r: any) => r.user_id !== userId && r.description === userId && !sentTargetSet.has(r.user_id))
        .map((r: any) => ({
          id: r.id,
          senderId: r.user_id,
          receiverId: r.description,
          status: "pending",
          createdAt: r.created_at,
          senderProfile: allAlumni.find((a) => a.id === r.user_id),
        }));
    }
  } catch (err) {
    console.error("getIncomingConnectionRequests error:", err);
  }

  return [];
}

export async function getUserPendingConnectionIds(userId: string): Promise<{
  sentTargetIds: string[];
  receivedSenderIds: string[];
}> {
  if (!userId) return { sentTargetIds: [], receivedSenderIds: [] };
  try {
    const { data, error } = await supabase
      .from("community_posts")
      .select("user_id, description")
      .eq("content_type", "connection_request")
      .eq("title", "pending")
      .or(`user_id.eq.${userId},description.eq.${userId}`);

    if (!error && data) {
      // Outgoing pending requests
      const sentTargetIds = data
        .filter((r: any) => r.user_id === userId && r.description !== userId)
        .map((r: any) => r.description as string);

      const sentTargetSet = new Set(sentTargetIds);

      // Incoming pending requests (excluding self and excluding anyone current user already sent request to)
      const receivedSenderIds = data
        .filter((r: any) => r.description === userId && r.user_id !== userId && !sentTargetSet.has(r.user_id))
        .map((r: any) => r.user_id as string);

      return { sentTargetIds, receivedSenderIds };
    }
  } catch (err) {
    console.error("getUserPendingConnectionIds error:", err);
  }
  return { sentTargetIds: [], receivedSenderIds: [] };
}

export function isBatchmate(a?: AlumniProfile | null, b?: AlumniProfile | null): boolean {
  if (!a || !b || a.id === b.id) return false;
  const ugMatch = Boolean(a.ugBatchYear && b.ugBatchYear && a.ugBatchYear === b.ugBatchYear);
  const pgMatch = Boolean(a.pgBatchYear && b.pgBatchYear && a.pgBatchYear === b.pgBatchYear);
  return ugMatch || pgMatch;
}

export function getEffectiveConnectedAlumni(
  profile?: AlumniProfile | null,
  allAlumni: AlumniProfile[] = []
): AlumniProfile[] {
  if (!profile) return [];
  const idSet = new Set<string>(profile.connectedAlumniIds || []);

  // Automatically connect all batchmates (same UG or PG batch)
  for (const other of allAlumni) {
    if (other.id !== profile.id && isBatchmate(profile, other)) {
      idSet.add(other.id);
    }
  }

  return Array.from(idSet)
    .map((id) => allAlumni.find((a) => a.id === id))
    .filter(Boolean) as AlumniProfile[];
}

export function getConnectionStateSync(
  userId: string | undefined,
  targetId: string,
  allAlumni: AlumniProfile[]
): "none" | "pending_sent" | "pending_received" | "connected" {
  if (!userId || !targetId) return "none";
  if (userId === targetId) return "connected";

  const user = allAlumni.find((a) => a.id === userId);
  const target = allAlumni.find((a) => a.id === targetId);

  // Automatic mutual connection for same UG / PG batchmates!
  if (user && target && isBatchmate(user, target)) {
    return "connected";
  }

  if (user?.connectedAlumniIds?.includes(targetId)) {
    return "connected";
  }

  const targetProfile = target;
  if (targetProfile?.connectedAlumniIds?.includes(userId)) {
    return "connected";
  }

  return "none";
}

export async function getConnectionState(
  userId: string,
  targetId: string
): Promise<"none" | "pending_sent" | "pending_received" | "connected"> {
  if (userId === targetId) return "connected";

  const allAlumni = await getAlumniList();
  const syncState = getConnectionStateSync(userId, targetId, allAlumni);
  if (syncState !== "none") return syncState;

  try {
    const { data } = await supabase
      .from("community_posts")
      .select("*")
      .eq("content_type", "connection_request")
      .eq("title", "pending")
      .or(`user_id.eq.${userId},description.eq.${userId}`);

    if (data && data.length > 0) {
      const sentMatch = data.find(
        (r: any) => r.user_id === userId && r.description === targetId
      );
      if (sentMatch) return "pending_sent";

      const receivedMatch = data.find(
        (r: any) => r.user_id === targetId && r.description === userId
      );
      if (receivedMatch) return "pending_received";
    }
  } catch {}

  return "none";
}

// 4. Create Feed Text Post
export async function createFeedTextPost(
  profile: AlumniProfile,
  content: string,
  category: string = "Articles"
): Promise<CommunityPost> {
  const newPost: CommunityPost = {
    id: "post_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    userId: profile.id,
    authorName: profile.fullName,
    authorAvatar: profile.avatarUrl,
    authorBatch: profile.ugBatchYear ? `Batch ${profile.ugBatchYear}` : undefined,
    title: content.slice(0, 60) + (content.length > 60 ? "..." : ""),
    description: content,
    contentType: "text",
    category: category,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isPinned: false,
    isHidden: false,
    likesCount: 0,
    reportsCount: 0,
  };

  try {
    const { error } = await supabase.from("community_posts").insert({
      id: newPost.id,
      user_id: newPost.userId,
      author_name: newPost.authorName,
      author_avatar: newPost.authorAvatar,
      author_batch: newPost.authorBatch,
      title: newPost.title,
      description: newPost.description,
      content_type: newPost.contentType,
      category: newPost.category,
      created_at: newPost.createdAt,
      updated_at: newPost.updatedAt,
      is_pinned: false,
      is_hidden: false,
      likes_count: 0,
    });
    if (error) {
      console.warn("Supabase createFeedTextPost insert warning:", error.message);
    }
  } catch (err) {
    console.error("Supabase text post error:", err);
  }

  // Also save to community posts in local cache
  const existing = await getCommunityPosts();
  return newPost;
}

// ---------------------------------------------------------------------------
// Birthday Wishes (जन्मदिन की शुभकामनाएं)
// ---------------------------------------------------------------------------

export async function sendBirthdayWish(
  sender: AlumniProfile,
  recipientId: string,
  customMessage?: string
): Promise<{ success: boolean; wish: BirthdayWishItem }> {
  const newWish: BirthdayWishItem = {
    id: "bwish_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
    recipientId,
    senderId: sender.id,
    senderName: sender.fullName,
    senderAvatar: sender.avatarUrl,
    senderUgBatchYear: sender.ugBatchYear ? String(sender.ugBatchYear) : undefined,
    senderPgBatchYear: sender.pgBatchYear ? String(sender.pgBatchYear) : undefined,
    message: customMessage || "जन्मदिन की हार्दिक शुभकामनाएं और बहुत-बहुत बधाई! 🎂💐",
    createdAt: new Date().toISOString(),
  };

  try {
    const { error } = await supabase.from("birthday_wishes").insert({
      id: newWish.id,
      recipient_id: newWish.recipientId,
      sender_id: newWish.senderId,
      sender_name: newWish.senderName,
      sender_avatar: newWish.senderAvatar,
      sender_ug_batch_year: newWish.senderUgBatchYear,
      sender_pg_batch_year: newWish.senderPgBatchYear,
      message: newWish.message,
      created_at: newWish.createdAt,
    });
    if (error) {
      console.warn("sendBirthdayWish supabase insert warning:", error.message);
    }
  } catch (err) {
    console.error("sendBirthdayWish error:", err);
  }

  // Create notification for recipient
  await createNotification({
    userId: recipientId,
    actorId: sender.id,
    actorName: sender.fullName,
    actorAvatar: sender.avatarUrl,
    type: "birthday",
    title: "जन्मदिन की शुभकामनाएं! 🎂",
    message: `${sender.fullName} (${sender.ugBatchYear ? `UG ${sender.ugBatchYear}` : "Alumnus"}) ने आपको जन्मदिन की हार्दिक शुभकामनाएं भेजी हैं!`,
    link: "/birthdays",
  });

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("birthday_wishes_updated", { detail: newWish }));
  }

  return { success: true, wish: newWish };
}

export async function getBirthdayWishes(): Promise<BirthdayWishItem[]> {
  try {
    const { data, error } = await supabase
      .from("birthday_wishes")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data.map((r: any) => ({
        id: r.id,
        recipientId: r.recipient_id,
        senderId: r.sender_id,
        senderName: r.sender_name,
        senderAvatar: r.sender_avatar,
        senderUgBatchYear: r.sender_ug_batch_year,
        senderPgBatchYear: r.sender_pg_batch_year,
        message: r.message,
        createdAt: r.created_at,
      }));
    }
  } catch (err) {
    console.error("getBirthdayWishes error:", err);
  }

  return [];
}
