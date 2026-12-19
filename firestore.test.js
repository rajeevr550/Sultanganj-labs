const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_sgt_123";
const BOB_UID = "bob_sgt_456";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function validBookingPayload(uid, timestamp = new Date(Date.now() - 1000)) {
  return {
    userId: uid,
    bookingCode: "SGT-1042",
    patientName: "Rajeev Kumar",
    patientAge: 34,
    patientGender: "Male",
    phone: "9801234567",
    locality: "Station Road & Railway Chowk",
    address: "Near Station Chowk, Ward 12, Sultanganj",
    collectionType: "HOME",
    preferredDate: "Tomorrow",
    timeSlot: "6:00 AM - 8:00 AM (Fasting)",
    testIds: ["cbc", "thyroid_profile"],
    testNames: ["Complete Blood Count (CBC)", "Thyroid Profile (T3, T4, TSH)"],
    totalAmount: 750,
    status: "CONFIRMED",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function validInquiryPayload(uid, timestamp = new Date(Date.now() - 1000)) {
  return {
    userId: uid,
    name: "Rajeev Kumar",
    phone: "9801234567",
    locality: "Ajgaibinath Mandir Road",
    message: "Need home blood collection tomorrow morning at 7 AM.",
    status: "SUBMITTED",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated user cannot read or write bookings or inquiries", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("bookings").get());
  await assertFails(
    unauthDb.collection("users").doc(ALICE_UID).collection("bookings").doc("b1").set(validBookingPayload(ALICE_UID))
  );
  await assertFails(
    unauthDb.collection("users").doc(ALICE_UID).collection("inquiries").doc("inq1").set(validInquiryPayload(ALICE_UID))
  );
});

test("Owner can create, list, reschedule, and cancel Sultanganj booking; terminal & immutable guards enforced", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const created = new Date(Date.now() - 10000);
  const bookingRef = aliceDb.collection("users").doc(ALICE_UID).collection("bookings").doc("booking_1");

  await assertSucceeds(bookingRef.set(validBookingPayload(ALICE_UID, created)));
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("bookings").get());

  // Partial update: reschedule slot
  await assertSucceeds(
    bookingRef.update({
      timeSlot: "8:00 AM - 10:00 AM",
      updatedAt: new Date(Date.now() - 2000),
    })
  );

  // Reject extra @DocumentId 'id' field on create
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("bookings").doc("booking_2").set({
      ...validBookingPayload(ALICE_UID, created),
      id: "booking_2",
    })
  );

  // Reject immutable createdAt modification
  await assertFails(
    bookingRef.update({
      createdAt: new Date(Date.now() - 500),
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Cancel booking
  await assertSucceeds(
    bookingRef.update({
      status: "CANCELLED",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Terminal state lock: cannot update after CANCELLED
  await assertFails(
    bookingRef.update({
      timeSlot: "10:00 AM - 12:00 PM",
      updatedAt: new Date(Date.now() - 500),
    })
  );
});

test("Cross-user access to bookings and inquiries is denied", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await db.collection("users").doc(BOB_UID).collection("bookings").doc("b_bob").set(validBookingPayload(BOB_UID));
    await db.collection("users").doc(BOB_UID).collection("inquiries").doc("i_bob").set(validInquiryPayload(BOB_UID));
  });

  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  await assertFails(aliceDb.collection("users").doc(BOB_UID).collection("bookings").get());
  await assertFails(aliceDb.collection("users").doc(BOB_UID).collection("bookings").doc("b_bob").get());
  await assertFails(aliceDb.collection("users").doc(BOB_UID).collection("inquiries").get());
  await assertFails(
    aliceDb.collection("users").doc(BOB_UID).collection("bookings").doc("b_bob").update({
      status: "CANCELLED",
      updatedAt: new Date(Date.now() - 1000),
    })
  );
});

test("Owner can submit callback inquiry and future timestamps are rejected", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const inqRef = aliceDb.collection("users").doc(ALICE_UID).collection("inquiries").doc("inq_1");

  await assertSucceeds(inqRef.set(validInquiryPayload(ALICE_UID)));
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("inquiries").get());

  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("inquiries").doc("inq_bad").set(
      validInquiryPayload(ALICE_UID, new Date(Date.now() + 60000))
    )
  );
});

function validWebBookingPayload(timestamp = new Date(Date.now() - 1000)) {
  return {
    bookingCode: "SL-482910",
    patientName: "Sunita Devi",
    phone: "9876543210",
    collectionType: "HOME",
    locality: "Chowk Bazar & Main Market",
    address: "Ward 8, Near Kali Mandir, Sultanganj",
    preferredDate: "Tomorrow",
    timeSlot: "8:00 AM - 10:00 AM",
    testsSummary: "CBC (₹250), Thyroid Profile (₹450)",
    totalAmount: 700,
    status: "NEW",
    source: "WEB",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

test("Web bookings: public can only create valid NEW bookings; read/list/update/delete denied for public and non-admins", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, {
    email: "customer@example.com",
    email_verified: true,
  }).firestore();
  const unverifiedAdminDb = testEnv.authenticatedContext("fake_admin", {
    email: "rajeevr550@gmail.com",
    email_verified: false,
  }).firestore();

  await assertSucceeds(unauthDb.collection("web_bookings").doc("wb_1").set(validWebBookingPayload()));
  await assertFails(unauthDb.collection("web_bookings").doc("wb_bad_status").set({
    ...validWebBookingPayload(),
    status: "CONFIRMED",
  }));
  await assertFails(unauthDb.collection("web_bookings").doc("wb_bad_phone").set({
    ...validWebBookingPayload(),
    phone: "abc123",
  }));
  await assertFails(unauthDb.collection("web_bookings").get());
  await assertFails(unauthDb.collection("web_bookings").doc("wb_1").get());
  await assertFails(aliceDb.collection("web_bookings").get());
  await assertFails(aliceDb.collection("web_bookings").doc("wb_1").update({
    status: "CONFIRMED",
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertFails(unverifiedAdminDb.collection("web_bookings").get());
});

test("Web bookings: verified lab admin can list, update status, and delete", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const adminDb = testEnv.authenticatedContext("admin_uid", {
    email: "rajeevr550@gmail.com",
    email_verified: true,
  }).firestore();

  await assertSucceeds(unauthDb.collection("web_bookings").doc("wb_admin_1").set(validWebBookingPayload()));
  await assertSucceeds(adminDb.collection("web_bookings").get());
  await assertSucceeds(adminDb.collection("web_bookings").doc("wb_admin_1").update({
    status: "CONFIRMED",
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertFails(adminDb.collection("web_bookings").doc("wb_admin_1").update({
    totalAmount: 1,
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertSucceeds(adminDb.collection("web_bookings").doc("wb_admin_1").delete());
});

function validReportPayload(timestamp = new Date(Date.now() - 1000)) {
  return {
    bookingCode: "SL-482910",
    patientName: "Sunita Devi",
    phone: "9876543210",
    fileName: "cbc_report.pdf",
    mimeType: "application/pdf",
    dataBase64: "JVBERi0xLjQKJcTl8uXrp/Og0MTGCg==",
    sizeBytes: 1200,
    testsSummary: "CBC",
    notes: "All values normal",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

test("Reports: only verified admin can list/upload/update/delete; public can only get by unguessable >=16-char ID", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, {
    email: "customer@example.com",
    email_verified: true,
  }).firestore();
  const adminDb = testEnv.authenticatedContext("admin_uid", {
    email: "rajeevr550@gmail.com",
    email_verified: true,
  }).firestore();
  const reportId = "rpt_a1b2c3d4e5f60718293a4b5c";

  // Public/non-admin cannot upload or list
  await assertFails(unauthDb.collection("reports").doc(reportId).set(validReportPayload()));
  await assertFails(aliceDb.collection("reports").doc(reportId).set(validReportPayload()));
  await assertFails(unauthDb.collection("reports").get());
  await assertFails(aliceDb.collection("reports").get());

  // Short/guessable report ID rejected even for admin
  await assertFails(adminDb.collection("reports").doc("rpt_123").set(validReportPayload()));

  // Verified admin uploads and lists
  await assertSucceeds(adminDb.collection("reports").doc(reportId).set(validReportPayload()));
  await assertSucceeds(adminDb.collection("reports").get());

  // Customer with unguessable ID can fetch single report; short ID get denied
  await assertSucceeds(unauthDb.collection("reports").doc(reportId).get());
  await assertFails(unauthDb.collection("reports").doc("rpt_123").get());

  // Non-admin cannot delete; admin can link report on web_booking and delete report
  await assertFails(aliceDb.collection("reports").doc(reportId).delete());
  await assertSucceeds(unauthDb.collection("web_bookings").doc("wb_rpt_1").set({
    ...validWebBookingPayload(),
    reportKey: reportId,
  }));
  await assertSucceeds(adminDb.collection("web_bookings").doc("wb_rpt_1").update({
    status: "REPORT_READY",
    reportId,
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertSucceeds(adminDb.collection("reports").doc(reportId).collection("files").doc("f_cbc_01").set({
    fileName: "cbc.pdf",
    mimeType: "application/pdf",
    dataBase64: "JVBERi0xLjQKJcTl8uXrp/Og0MTGCg==",
    sizeBytes: 1200,
    createdAt: new Date(Date.now() - 500),
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertSucceeds(unauthDb.collection("reports").doc(reportId).collection("files").doc("f_cbc_01").get());
  await assertFails(unauthDb.collection("reports").doc(reportId).collection("files").get());
  await assertFails(aliceDb.collection("reports").doc(reportId).collection("files").doc("f_bad").set({
    fileName: "hack.pdf",
    mimeType: "application/pdf",
    dataBase64: "JVBERi0xLjQKJcTl8uXrp/Og0MTGCg==",
    sizeBytes: 100,
    createdAt: new Date(Date.now() - 500),
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertSucceeds(adminDb.collection("reports").doc(reportId).collection("files").doc("f_cbc_01").delete());
  await assertSucceeds(adminDb.collection("reports").doc(reportId).delete());
});

test("SiteConfig: public can get 'public' doc; only verified lab admin can write/update/delete", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, {
    email: "customer@example.com",
    email_verified: true,
  }).firestore();
  const adminDb = testEnv.authenticatedContext("admin_uid", {
    email: "rajeevr550@gmail.com",
    email_verified: true,
  }).firestore();

  const payload = {
    configJson: JSON.stringify({ branding: { name: "Sultanganj Labs" }, tests: [] }),
    version: 1,
    updatedAt: new Date(Date.now() - 1000),
  };

  await assertFails(unauthDb.collection("site_config").doc("public").set(payload));
  await assertFails(aliceDb.collection("site_config").doc("public").set(payload));
  await assertFails(unauthDb.collection("site_config").get());
  await assertFails(adminDb.collection("site_config").doc("other").set(payload));

  await assertSucceeds(adminDb.collection("site_config").doc("public").set(payload));
  await assertSucceeds(unauthDb.collection("site_config").doc("public").get());
  await assertSucceeds(adminDb.collection("site_config").doc("public").update({
    configJson: JSON.stringify({ branding: { name: "Sultanganj Labs Live" }, tests: [] }),
    version: 2,
    updatedAt: new Date(Date.now() - 500),
  }));
  await assertFails(aliceDb.collection("site_config").doc("public").delete());
  await assertSucceeds(adminDb.collection("site_config").doc("public").delete());
});

test("App Admin Code: super-admin sets hash; valid staff unlocks app-only admin; wrong hash, disabled, rotated, and web config edits are denied", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID, {
    email: "staff.bob@gmail.com",
    email_verified: true,
  }).firestore();
  const aliceDb = testEnv.authenticatedContext(ALICE_UID, {
    email: "customer@example.com",
    email_verified: true,
  }).firestore();
  const adminDb = testEnv.authenticatedContext("admin_uid", {
    email: "rajeevr550@gmail.com",
    email_verified: true,
  }).firestore();

  const validHash = "a".repeat(64);
  const wrongHash = "b".repeat(64);
  const rotatedHash = "c".repeat(64);

  // Non-super-admin cannot write or read admin_settings/app_access
  await assertFails(
    bobDb.collection("admin_settings").doc("app_access").set({
      codeHash: validHash,
      enabled: true,
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Before code is set, Bob cannot unlock app_admins/bob
  await assertFails(
    bobDb.collection("app_admins").doc(BOB_UID).set({
      uid: BOB_UID,
      email: "staff.bob@gmail.com",
      displayName: "Bob Staff",
      codeHash: validHash,
      grantedAt: new Date(Date.now() - 1000),
    })
  );

  // Super Admin sets hashed App Admin Code
  await assertSucceeds(
    adminDb.collection("admin_settings").doc("app_access").set({
      codeHash: validHash,
      enabled: true,
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Staff / public cannot read admin_settings/app_access or list app_admins
  await assertFails(unauthDb.collection("admin_settings").doc("app_access").get());
  await assertFails(bobDb.collection("admin_settings").doc("app_access").get());
  await assertFails(bobDb.collection("app_admins").get());

  // Wrong code hash fails
  await assertFails(
    bobDb.collection("app_admins").doc(BOB_UID).set({
      uid: BOB_UID,
      email: "staff.bob@gmail.com",
      displayName: "Bob Staff",
      codeHash: wrongHash,
      grantedAt: new Date(Date.now() - 1000),
    })
  );

  // Impersonating another UID fails
  await assertFails(
    bobDb.collection("app_admins").doc(ALICE_UID).set({
      uid: ALICE_UID,
      email: "staff.bob@gmail.com",
      displayName: "Bob Staff",
      codeHash: validHash,
      grantedAt: new Date(Date.now() - 1000),
    })
  );

  // Valid code hash succeeds for Bob
  await assertSucceeds(
    bobDb.collection("app_admins").doc(BOB_UID).set({
      uid: BOB_UID,
      email: "staff.bob@gmail.com",
      displayName: "Bob Staff",
      codeHash: validHash,
      grantedAt: new Date(Date.now() - 1000),
    })
  );

  // Bob (app staff) can now manage web_bookings & upload reports, while Alice still cannot
  await assertSucceeds(unauthDb.collection("web_bookings").doc("wb_staff_1").set(validWebBookingPayload()));
  await assertSucceeds(bobDb.collection("web_bookings").get());
  await assertSucceeds(
    bobDb.collection("web_bookings").doc("wb_staff_1").update({
      status: "CONFIRMED",
      updatedAt: new Date(Date.now() - 500),
    })
  );
  const staffRptId = "rpt_staff_1234567890abcdef";
  await assertSucceeds(bobDb.collection("reports").doc(staffRptId).set(validReportPayload()));
  await assertFails(aliceDb.collection("web_bookings").get());

  // CRITICAL: Bob (app-code staff) STILL CANNOT modify site_config/public or admin_settings/app_access
  await assertFails(
    bobDb.collection("site_config").doc("public").set({
      configJson: JSON.stringify({ branding: { name: "Hacked" }, tests: [] }),
      version: 99,
      updatedAt: new Date(Date.now() - 500),
    })
  );
  await assertFails(bobDb.collection("admin_settings").doc("app_access").get());

  // Super Admin disables code -> Bob immediately loses access
  await assertSucceeds(
    adminDb.collection("admin_settings").doc("app_access").update({
      enabled: false,
      updatedAt: new Date(Date.now() - 400),
    })
  );
  await assertFails(bobDb.collection("web_bookings").get());
  await assertFails(bobDb.collection("reports").doc("rpt_staff_blocked_987654321").set(validReportPayload()));

  // Super Admin rotates code & re-enables -> Bob's old grant stays invalid until he enters new code
  await assertSucceeds(
    adminDb.collection("admin_settings").doc("app_access").update({
      codeHash: rotatedHash,
      enabled: true,
      updatedAt: new Date(Date.now() - 300),
    })
  );
  await assertFails(bobDb.collection("web_bookings").get());

  // Bob updates his grant with rotatedHash -> access restored; Super Admin can list & revoke
  await assertSucceeds(
    bobDb.collection("app_admins").doc(BOB_UID).set({
      uid: BOB_UID,
      email: "staff.bob@gmail.com",
      displayName: "Bob Staff",
      codeHash: rotatedHash,
      grantedAt: new Date(Date.now() - 200),
    })
  );
  await assertSucceeds(bobDb.collection("web_bookings").get());
  await assertSucceeds(adminDb.collection("app_admins").get());
  await assertSucceeds(adminDb.collection("app_admins").doc(BOB_UID).delete());
  await assertFails(bobDb.collection("web_bookings").get());
});



