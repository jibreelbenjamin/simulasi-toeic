"use client";

import { useState } from "react";
import { useRolling } from "@/hooks/useRolling";
import { CBT } from "@/lib/cbt";
import { MONTHS, MONTHS_LONG, type Identity } from "@/lib/cbt-session";
import { randomIdNo, randomSecretCode } from "@/lib/credentials";
import { AGREEMENT, INTRO_FEATURES, INTRO_HTML, REGULATION_HTML } from "@/data/cbt-texts";
import { CbtButton, CbtDialog, MessageBox, RollingBox } from "./Controls";

/* eslint-disable @next/next/no-img-element */

const docClass =
  "[&_ol]:list-decimal [&_ol]:pl-7 [&_ol_ol]:list-[lower-alpha] [&_ol_ol]:pl-9 [&_li]:mb-[6px] [&_p]:mb-0 [&_.center]:text-center";

// ---------------------------------------------------------------------------
// Regulation
// ---------------------------------------------------------------------------
export function RegulationScreen({ onNext, onCancel }: { onNext: () => void; onCancel: () => void }) {
  const [agree, setAgree] = useState(false);
  return (
    <CbtDialog title="Regulation" width={941}>
      <div className="relative" style={{ height: 546 }}>
        <div
          className={`cbt-scrollbox absolute left-[15px] top-[13px] h-[414px] w-[910px] px-[3px] text-justify text-[16px] leading-[1.15] ${docClass}`}
          dangerouslySetInnerHTML={{ __html: REGULATION_HTML }}
        />
        <div className="absolute left-[15px] top-[436px] h-[102px] w-[910px] border border-[#a0a0a0]">
          <span className="absolute left-[21px] top-[10px] text-[16px]">Agreement</span>
          <textarea
            readOnly
            value={AGREEMENT}
            className="absolute left-[154px] top-[4px] h-[52px] w-[732px] resize-none border border-[#b1ceed] bg-[#f0f0f0] px-1 text-[16px] leading-[1.2] text-[#6d6d6d] outline-none"
          />
          <label className="absolute left-[21px] top-[67px] flex items-center gap-[85px] text-[16px]">
            I agree
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          </label>
          <CbtButton label="Next" small disabled={!agree} className="absolute left-[666px] top-[64px] w-[94px]" onClick={onNext} />
          <CbtButton label="Cancel" small className="absolute left-[778px] top-[64px] w-[94px]" onClick={onCancel} />
        </div>
      </div>
    </CbtDialog>
  );
}

// ---------------------------------------------------------------------------
// Test Taker Identity
// ---------------------------------------------------------------------------
export function IdentityScreen({
  authKey,
  adminNo,
  initial,
  onConfirm,
  onCancel,
}: {
  authKey: string;
  adminNo: string;
  initial: Identity | null;
  onConfirm: (id: Identity) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState<Identity>(
    () =>
      initial ?? {
        name: "",
        idNo: randomIdNo(),
        dobDay: "01",
        dobMonth: "Jan",
        dobYear: "2005",
        sex: "",
        phone: "",
        email: "",
        countryCode: "265",
        languageCode: "328",
        group: "",
        custom1: "",
        custom2: "",
        custom3: "",
      },
  );
  // ID/Passport No. and the supervisor's Secret Code are filled in for the candidate.
  const [startIdNo] = useState(f.idNo);
  const idRoll = useRolling(startIdNo, { delay: 150 });
  const [secretCode] = useState(randomSecretCode);
  const secret = useRolling(secretCode, { delay: 300 });
  const [msg, setMsg] = useState<null | "missing" | "confirm">(null);
  const set = <K extends keyof Identity>(k: K, v: Identity[K]) => setF((x) => ({ ...x, [k]: v }));

  const years = Array.from({ length: 70 }, (_, i) => String(new Date().getFullYear() - 8 - i));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
  const name = (list: { code: string; name: string }[], code: string) => list.find((x) => x.code === code)?.name ?? "NONE";

  const confirm = () => {
    if (!f.name.trim() || !f.idNo.trim() || !f.sex) return setMsg("missing");
    setMsg("confirm");
  };

  const row = "absolute text-[16px]";
  return (
    <CbtDialog title="Test Taker Identity" width={926}>
      <div className="relative" style={{ height: 388 }}>
        <span className={`${row} left-[24px] top-[16px]`}>Authorization Key</span>
        <input readOnly value={authKey} className="cbt-input absolute left-[156px] top-[14px] w-[193px]" />
        <span className={`${row} left-[761px] top-[16px]`}>Admin No.</span>
        <input readOnly value={adminNo} className="cbt-input absolute left-[842px] top-[14px] w-[70px]" />

        <div className="absolute left-0 right-0 top-[53px] h-[281px] border-y border-[#a0a0a0]">
          <div className="absolute bottom-0 left-[474px] top-0 border-l border-[#a0a0a0]" />
          {/* left column */}
          <span className={`${row} left-[24px] top-[22px]`}>Name</span>
          <input value={f.name} maxLength={40} onChange={(e) => set("name", e.target.value.toUpperCase())} className="cbt-input absolute left-[142px] top-[20px] w-[288px]" />
          <span className={`${row} left-[24px] top-[57px]`}>ID/Passport No.</span>
          {idRoll.done ? (
            <input value={f.idNo} maxLength={20} onChange={(e) => set("idNo", e.target.value)} className="cbt-input absolute left-[142px] top-[56px] w-[288px]" />
          ) : (
            <RollingBox {...idRoll} length={startIdNo.length} className="absolute left-[142px] top-[56px] w-[288px]" />
          )}
          <span className={`${row} left-[24px] top-[92px]`}>Date of Birth</span>
          <select value={f.dobDay} onChange={(e) => set("dobDay", e.target.value)} className="cbt-input absolute left-[142px] top-[92px] w-[50px]">
            {days.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <select value={f.dobMonth} onChange={(e) => set("dobMonth", e.target.value)} className="cbt-input absolute left-[195px] top-[92px] w-[61px]">
            {MONTHS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select value={f.dobYear} onChange={(e) => set("dobYear", e.target.value)} className="cbt-input absolute left-[259px] top-[92px] w-[68px]">
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <span className={`${row} left-[358px] top-[94px] text-[#ff0000]`}>[DD/MM/YYYY]</span>
          <span className={`${row} left-[24px] top-[128px]`}>Sex</span>
          <div className="absolute left-[142px] top-[124px] flex h-[30px] items-center gap-3 bg-[#f0f0f0] px-1.5 text-[16px]">
            <label className="flex items-center gap-1">
              <input type="radio" name="sex" checked={f.sex === "M"} onChange={() => set("sex", "M")} /> Male
            </label>
            <label className="flex items-center gap-1">
              <input type="radio" name="sex" checked={f.sex === "F"} onChange={() => set("sex", "F")} /> Female
            </label>
          </div>
          <span className={`${row} left-[24px] top-[163px]`}>Phone no.</span>
          <input value={f.phone} maxLength={15} inputMode="tel" onChange={(e) => set("phone", e.target.value.replace(/[^\d+]/g, ""))} className="cbt-input absolute left-[142px] top-[162px] w-[178px]" />
          <span className={`${row} left-[24px] top-[198px]`}>Email</span>
          <input value={f.email} maxLength={50} type="email" onChange={(e) => set("email", e.target.value)} className="cbt-input absolute left-[142px] top-[198px] w-[322px]" />

          {/* right column */}
          <span className={`${row} left-[492px] top-[22px]`}>Country Code</span>
          <input value={f.countryCode} readOnly className="cbt-input absolute left-[616px] top-[20px] w-[48px]" />
          <span className={`${row} left-[492px] top-[57px]`}>Language Code</span>
          <input value={f.languageCode} readOnly className="cbt-input absolute left-[616px] top-[55px] w-[48px]" />
          <div className="absolute left-[743px] top-[10px] flex h-[108px] w-[96px] items-end justify-center overflow-hidden bg-[#d9d9d9]" aria-label="Foto peserta">
            <svg viewBox="0 0 96 108" className="h-full w-full" aria-hidden>
              <circle cx="48" cy="40" r="20" fill="#a8a8a8" />
              <ellipse cx="48" cy="104" rx="38" ry="36" fill="#a8a8a8" />
            </svg>
          </div>
          {(
            [
              ["Group  #", "group", CBT.lists.groupcd, 137],
              ["Custom 1", "custom1", CBT.lists.custcd1, 173],
              ["Custom 2", "custom2", CBT.lists.custcd2, 208],
              ["Custom 3", "custom3", [] as { code: string; name: string }[], 243],
            ] as const
          ).map(([label, k, list, top]) => (
            <div key={k}>
              <span className={`${row} left-[494px]`} style={{ top: top + 2 }}>
                {label}
              </span>
              <select
                value={f[k]}
                onChange={(e) => set(k, e.target.value)}
                className="cbt-input absolute left-[577px] w-[64px]"
                style={{ top }}
              >
                <option value=""> </option>
                {list.map((x) => (
                  <option key={x.code} value={x.code}>
                    {x.code}
                  </option>
                ))}
              </select>
              <input readOnly value={name(list, f[k])} className="cbt-input absolute left-[649px] w-[256px]" style={{ top }} />
            </div>
          ))}
        </div>

        <span className={`${row} left-[24px] top-[352px]`}>Secret Code (Supervisor)</span>
        {secret.done ? (
          <input readOnly value={secretCode} className="cbt-input absolute left-[219px] top-[349px] w-[204px]" />
        ) : (
          <RollingBox {...secret} length={secretCode.length} readOnly className="absolute left-[219px] top-[349px] w-[204px]" />
        )}
        <CbtButton
          label="Confirm"
          small
          disabled={!secret.done || !idRoll.done}
          className="absolute left-[681px] top-[349px] w-[94px]"
          onClick={confirm}
        />
        <CbtButton label="Cancel" small className="absolute left-[798px] top-[349px] w-[94px]" onClick={onCancel} />
      </div>
      {msg === "missing" && (
        <MessageBox
          title="Registration"
          icon="warning"
          lines={["Please complete your Name, ID/Passport No. and Sex."]}
          buttons={[{ label: "OK", isDefault: true, onClick: () => setMsg(null) }]}
        />
      )}
      {msg === "confirm" && (
        <MessageBox
          title="Registration"
          lines={[
            `You registered as:\nName : ${f.name}\nID no / Passport : ${f.idNo}\nDate of Birth : ${f.dobDay} ${
              MONTHS_LONG[MONTHS.indexOf(f.dobMonth)]
            } ${f.dobYear}\nSex : ${f.sex === "M" ? "MALE" : "FEMALE"}\nEmail : ${f.email}`,
          ]}
          buttons={[
            { label: "Yes", onClick: () => onConfirm(f) },
            { label: "No", isDefault: true, onClick: () => setMsg(null) },
          ]}
        />
      )}
    </CbtDialog>
  );
}

// ---------------------------------------------------------------------------
// Questionnaire (QUESTIONER0/1)
// ---------------------------------------------------------------------------
export function QuestionnaireScreen({
  pos,
  answers,
  onAnswer,
  onPos,
  onDone,
}: {
  pos: number;
  answers: Record<number, string>;
  onAnswer: (no: number, key: string) => void;
  onPos: (pos: number) => void;
  onDone: () => void;
}) {
  const items = CBT.questionnaire;
  const q = items[pos];
  const [missing, setMissing] = useState(false);
  const twoCols = q.options.length > 12;

  // "Skip to Question #6" / "skip to question #13" in the options
  const next = () => {
    const a = answers[q.no];
    if (!a) return setMissing(true);
    const opt = q.options.find((o) => o.key === a);
    const skip = opt?.text.match(/skip to question\s*#\s*(\d+)/i);
    const target = skip ? items.findIndex((x) => x.no === Number(skip[1])) : pos + 1;
    if (target >= items.length) onDone();
    else onPos(target);
  };
  const prev = () => {
    // step back over questions that were skipped
    let p = pos - 1;
    while (p > 0 && !answers[items[p].no]) p--;
    onPos(Math.max(0, p));
  };

  return (
    <CbtDialog title="Questionnaire" width={998}>
      <div className="relative px-[19px] pb-6 pt-[14px]" style={{ minHeight: 468 }}>
        <p className="text-[20px] font-bold leading-tight">{q.section}</p>
        <p className="text-[16px]">{q.desc}</p>
        <div className="mt-[66px] flex gap-[16px] pl-[11px] pr-[120px] text-[16px] font-bold">
          <span>{q.no}.</span>
          <span>{q.question}</span>
        </div>
        <div className={`mt-[14px] pl-[46px] pr-[120px] text-[16px] ${twoCols ? "grid grid-cols-2 gap-x-6" : ""}`} role="radiogroup">
          {q.options.map((o) => (
            <label key={o.key} className="flex items-start gap-[12px] py-[2px] leading-[19px]">
              <input
                type="radio"
                name={`q${q.no}`}
                className="mt-[3px] shrink-0"
                checked={answers[q.no] === o.key}
                onChange={() => onAnswer(q.no, o.key)}
              />
              <span>
                {o.key}. {o.text}
              </span>
            </label>
          ))}
        </div>
        <div className="absolute right-[31px] top-[200px] flex flex-col gap-[24px]">
          {pos > 0 && <CbtButton label="Previous" small className="w-[87px]" onClick={prev} />}
          <CbtButton label="Next" accel="N" small variant="default" className="w-[87px]" onClick={next} />
        </div>
      </div>
      {missing && (
        <MessageBox
          title="Questionnaire"
          icon="warning"
          lines={["Please choose your answer."]}
          buttons={[{ label: "OK", isDefault: true, onClick: () => setMissing(false) }]}
        />
      )}
    </CbtDialog>
  );
}

// ---------------------------------------------------------------------------
// About: TOEIC (INTRODUCTION.RTF)
// ---------------------------------------------------------------------------
export function AboutScreen({ onStart, onCancel }: { onStart: () => void; onCancel: () => void }) {
  const [ask, setAsk] = useState(false);
  return (
    <CbtDialog title="About:  TOEIC" width={941}>
      <div className="relative" style={{ height: 547 }}>
        <div className={`cbt-scrollbox absolute left-[15px] top-[12px] h-[483px] w-[910px] px-[4px] text-justify text-[14.67px] leading-[1.35] ${docClass}`}>
          <div dangerouslySetInnerHTML={{ __html: INTRO_HTML }} />
          <table className="mx-auto mt-4 border-collapse text-left text-[14.67px]">
            <tbody>
              {INTRO_FEATURES.map((r) => (
                <tr key={r.img}>
                  <td className="w-[226px] border border-black px-2 py-1 text-center align-middle">
                    <img src={r.img} width={r.w} height={r.h} alt="" className="mx-auto max-w-[210px] h-auto" />
                  </td>
                  <td className="w-[366px] border border-black px-1 py-1 align-middle" dangerouslySetInnerHTML={{ __html: r.html }} />
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-12 pb-40 text-center">Silahkan klik “Next” jika anda sudah selesai membaca.</p>
        </div>
        <CbtButton label="Next" accel="N" small variant="default" className="absolute left-[705px] top-[510px] w-[94px]" onClick={() => setAsk(true)} />
        <CbtButton label="Cancel" small className="absolute left-[816px] top-[510px] w-[94px]" onClick={onCancel} />
      </div>
      {ask && (
        <MessageBox
          title="System"
          lines={["Ready to Start?"]}
          buttons={[
            { label: "Yes", onClick: onStart },
            { label: "No", isDefault: true, onClick: () => setAsk(false) },
          ]}
        />
      )}
    </CbtDialog>
  );
}
