"use client";

import { useRouter } from "next/navigation";
import { Fragment, startTransition, useState } from "react";
import { useRolling } from "@/hooks/useRolling";
import { loadCbtSession } from "@/lib/cbt-session";
import { randomAdminNo, randomAuthKey } from "@/lib/credentials";
import { CbtButton, MessageBox } from "./Controls";
import { Shell } from "./Shell";

/* eslint-disable @next/next/no-img-element */

/** Credentials to fill in: those of an unfinished test (so it resumes), otherwise new random ones. */
function initialCredentials() {
  const saved = loadCbtSession();
  if (saved) return { authKey: saved.authKey, adminNo: saved.adminNo ?? randomAdminNo() };
  return { authKey: randomAuthKey(), adminNo: randomAdminNo() };
}

/** A .cbt-input box whose characters spin before they lock in. */
function RollingBox({ shown, settled, length, readOnly, className }: {
  shown: string;
  settled: number;
  length: number;
  readOnly?: boolean;
  className: string;
}) {
  return (
    <div className={`cbt-input flex items-center ${readOnly ? "is-readonly" : ""} ${className}`} aria-busy="true">
      {Array.from({ length }, (_, i) => (
        <span key={`${i}-${i < settled}`} aria-hidden className={i < settled ? "cbt-settle-char" : "cbt-roll-char"}>
          {shown[i] ?? "0"}
        </span>
      ))}
    </div>
  );
}

/** ITC login dialog: Admin No. + Authorization Key, both filled in automatically. */
export function LoginScreen({
  onLogin,
  onCancel,
}: {
  onLogin: (authKey: string, adminNo: string) => void;
  /** Called with the navigation to the onboarding page, so the next visit draws new credentials. */
  onCancel: () => void;
}) {
  const router = useRouter();
  const [creds] = useState(initialCredentials);
  const [tab, setTab] = useState<"login" | "service">("login");
  const [key, setKey] = useState(creds.authKey);
  const [error, setError] = useState(false);

  const admin = useRolling(creds.adminNo, { spin: 350, stagger: 60 });
  const auth = useRolling(creds.authKey, { delay: 150 });
  const ready = admin.done && auth.done;

  const enter = () => {
    if (!ready) return;
    if (!/^\d{10}$/.test(key.trim())) return setError(true);
    onLogin(key.trim(), creds.adminNo);
  };

  const keyBox = "absolute left-[70px] top-[111px] w-[221px]";
  return (
    <Shell>
      <div className="flex min-h-full flex-col items-center justify-center px-2 py-10">
        <div className="cbt-dialog relative mb-5 mr-5" style={{ width: 521, height: 368 }}>
          <img src="/cbt/itc-logo.png" width={150} height={60} alt="ITC" className="absolute left-[185px] top-[23px]" />
          <p className="absolute inset-x-0 top-[110px] text-center text-[15px] text-[#808080]">
            Secure test administration access
          </p>
          <div className="absolute left-[3px] right-[3px] top-[138px] flex h-[31px] text-[15px] font-bold text-white">
            <button
              type="button"
              onClick={() => setTab("login")}
              className="w-[231px]"
              style={{ background: tab === "login" ? "#23477f" : "#5e6893" }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setTab("service")}
              className="flex-1"
              style={{ background: tab === "service" ? "#23477f" : "#5e6893" }}
            >
              CBT Service
            </button>
          </div>
          <div className="absolute bottom-[3px] left-[3px] right-[3px] top-[169px] bg-[#6ca6db] text-[16px] text-[#0a0a0a]">
            <label className="absolute left-[70px] top-[27px]" htmlFor="admin">
              Admin No.
            </label>
            {admin.done ? (
              <input id="admin" readOnly value={creds.adminNo} className="cbt-input absolute left-[70px] top-[48px] w-[221px]" />
            ) : (
              <RollingBox
                {...admin}
                length={creds.adminNo.length}
                readOnly
                className="absolute left-[70px] top-[48px] w-[221px]"
              />
            )}
            {tab === "login" ? (
              <Fragment key="login">
                <label className="absolute left-[72px] top-[90px]" htmlFor="authkey">
                  Authorization Key
                </label>
                {auth.done ? (
                  <input
                    id="authkey"
                    autoFocus
                    inputMode="numeric"
                    maxLength={10}
                    autoComplete="off"
                    value={key}
                    onChange={(e) => setKey(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => e.key === "Enter" && enter()}
                    className={`cbt-input ${keyBox}`}
                  />
                ) : (
                  <RollingBox {...auth} length={creds.authKey.length} className={keyBox} />
                )}
                <CbtButton label="Enter" small disabled={!ready} className="absolute left-[334px] top-[66px] w-[99px]" onClick={enter} />
                <CbtButton
                  label="Cancel"
                  small
                  className="absolute left-[334px] top-[107px] w-[99px]"
                  onClick={() =>
                    startTransition(() => {
                      onCancel();
                      router.push("/");
                    })
                  }
                />
              </Fragment>
            ) : (
              // Service menu of the test administrator: not available to candidates.
              <Fragment key="service">
                <label className="absolute left-[72px] top-[90px]" htmlFor="service">
                  Service Password
                </label>
                <input id="service" type="password" disabled className={`cbt-input ${keyBox}`} />
                <CbtButton label="Enter" small disabled className="absolute left-[334px] top-[66px] w-[99px]" />
                <CbtButton label="Cancel" small className="absolute left-[334px] top-[107px] w-[99px]" onClick={() => setTab("login")} />
              </Fragment>
            )}
            <span className="absolute bottom-[4px] left-[5px] text-[11px] text-[#1f3864]">PT. INTERNATIONAL TEST CENTER INDO</span>
            <span className="absolute bottom-[4px] right-[6px] text-[11px] text-[#1f3864]">Ver. CBTHB 1.2</span>
          </div>
        </div>
      </div>
      {error && (
        <MessageBox
          title="Login"
          icon="warning"
          lines={["Authorization Key is not valid.", "Please enter the 10-digit Authorization Key."]}
          buttons={[{ label: "OK", isDefault: true, onClick: () => setError(false) }]}
        />
      )}
    </Shell>
  );
}
