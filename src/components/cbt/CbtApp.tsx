"use client";

import { useCallback, useEffect, useState } from "react";
import { unlockAudio } from "@/lib/audio";
import { CBT } from "@/lib/cbt";
import { buildForm, randomForm, toOriginal } from "@/lib/form";
import { addHistory, newId, type HistoryRecord } from "@/lib/session";
import { clearCbtSession, loadCbtSession, saveCbtSession, type CbtSession } from "@/lib/cbt-session";
import { CbtResult } from "./CbtResult";
import { LoginScreen } from "./LoginScreen";
import { AboutScreen, IdentityScreen, QuestionnaireScreen, RegulationScreen } from "./PreTestScreens";
import { Shell } from "./Shell";
import { TestRunner } from "./TestRunner";

/**
 * The CBT program flow: Login → Regulation → Test Taker Identity → Questionnaire →
 * About: TOEIC → test (Listening, Reading) → End of Test → score report.
 * The login dialog fills in the credentials of an unfinished test, so logging in resumes it.
 */
export default function CbtApp() {
  const [session, setSession] = useState<CbtSession | null>(null);
  const [record, setRecord] = useState<HistoryRecord | null>(null);
  const [volume, setVolume] = useState(0.8);
  // The route stays mounted while hidden, so a new login dialog is keyed in on Cancel.
  const [loginKey, setLoginKey] = useState(0);

  useEffect(() => {
    if (session) saveCbtSession(session);
  }, [session]);

  const update = useCallback((fn: (s: CbtSession) => CbtSession) => setSession((s) => (s ? fn(s) : s)), []);

  const login = (authKey: string, adminNo: string) => {
    unlockAudio();
    const saved = loadCbtSession();
    if (saved && saved.authKey === authKey) return setSession(saved);
    const form = randomForm();
    setSession({
      version: 2,
      id: newId(),
      authKey,
      adminNo,
      stage: "regulation",
      identity: null,
      questionnaire: {},
      questionnairePos: 0,
      screenVariant: form.screenVariant,
      optionVariant: form.optionVariant,
      pos: 0,
      answers: {},
      marked: [],
      listeningDeadline: null,
      readingDeadline: null,
      startedAt: Date.now(),
    });
  };

  const cancel = () => {
    clearCbtSession();
    setSession(null);
  };

  const finish = (timedOut: boolean) => {
    if (!session) return;
    const form = buildForm(session.screenVariant, session.optionVariant);
    const rec: HistoryRecord = {
      id: session.id,
      mode: "simulasi",
      name: session.identity?.name ?? "",
      parts: [1, 2, 3, 4, 5, 6, 7],
      answers: toOriginal(form, session.answers),
      startedAt: session.startedAt,
      finishedAt: Date.now(),
      ...(timedOut && { timedOut }),
      cbt: {
        screenVariant: session.screenVariant,
        optionVariant: session.optionVariant,
        displayAnswers: session.answers,
        authKey: session.authKey,
      },
    };
    addHistory(rec);
    clearCbtSession();
    setSession(null);
    setRecord(rec);
  };

  if (record) return <CbtResult record={record} onDone={() => setRecord(null)} />;
  if (!session) return <LoginScreen key={loginKey} onLogin={login} onCancel={() => setLoginKey((k) => k + 1)} />;

  const name = session.identity?.name ?? "";
  switch (session.stage) {
    case "regulation":
      return (
        <Shell>
          <RegulationScreen onNext={() => update((s) => ({ ...s, stage: "identity" }))} onCancel={cancel} />
        </Shell>
      );
    case "identity":
      return (
        <Shell>
          <IdentityScreen
            authKey={session.authKey}
            adminNo={session.adminNo ?? CBT.adminNo}
            initial={session.identity}
            onConfirm={(identity) => update((s) => ({ ...s, identity, stage: "questionnaire" }))}
            onCancel={cancel}
          />
        </Shell>
      );
    case "questionnaire":
      return (
        <Shell name={name} authKey={session.authKey}>
          <QuestionnaireScreen
            pos={session.questionnairePos}
            answers={session.questionnaire}
            onAnswer={(no, key) => update((s) => ({ ...s, questionnaire: { ...s.questionnaire, [no]: key } }))}
            onPos={(p) => update((s) => ({ ...s, questionnairePos: p }))}
            onDone={() => update((s) => ({ ...s, stage: "about" }))}
          />
        </Shell>
      );
    case "about":
      return (
        <Shell name={name} authKey={session.authKey}>
          <AboutScreen
            onStart={() => {
              unlockAudio();
              update((s) => ({ ...s, stage: "test", pos: 0 }));
            }}
            onCancel={cancel}
          />
        </Shell>
      );
    default:
      return (
        <TestRunner
          session={session}
          update={update}
          volume={volume}
          onVolume={setVolume}
          onFinished={finish}
          onQuit={cancel}
        />
      );
  }
}
