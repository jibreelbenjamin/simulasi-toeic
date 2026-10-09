"use client";

import Link from "next/link";
import { useState } from "react";
import { CBT } from "@/lib/cbt";
import { CbtButton, MessageBox } from "./Controls";
import { Shell } from "./Shell";

/* eslint-disable @next/next/no-img-element */

/** ITC login dialog: Admin No. (fixed for the package) + Authorization Key. */
export function LoginScreen({ onLogin }: { onLogin: (authKey: string) => void }) {
  const [tab, setTab] = useState<"login" | "service">("login");
  const [key, setKey] = useState("");
  const [error, setError] = useState(false);

  const enter = () => {
    if (!/^\d{10}$/.test(key.trim())) return setError(true);
    onLogin(key.trim());
  };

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
            <input id="admin" readOnly value={CBT.adminNo} className="cbt-input absolute left-[70px] top-[48px] w-[221px]" />
            <label className="absolute left-[72px] top-[90px]" htmlFor="authkey">
              Authorization Key
            </label>
            {tab === "login" ? (
              <>
                <input
                  id="authkey"
                  autoFocus
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="off"
                  value={key}
                  onChange={(e) => setKey(e.target.value.replace(/\D/g, ""))}
                  onKeyDown={(e) => e.key === "Enter" && enter()}
                  className="cbt-input absolute left-[70px] top-[111px] w-[221px]"
                />
                <CbtButton label="Enter" small className="absolute left-[334px] top-[66px] w-[99px]" onClick={enter} />
                <CbtButton
                  label="Cancel"
                  small
                  className="absolute left-[334px] top-[107px] w-[99px]"
                  onClick={() => setKey("")}
                />
              </>
            ) : (
              <>
                <input id="authkey" readOnly value={key} className="cbt-input absolute left-[70px] top-[111px] w-[221px]" />
                <Link href="/riwayat" className="cbt-btn is-small absolute left-[334px] top-[66px] inline-flex w-[99px] items-center justify-center">
                  Riwayat
                </Link>
                <Link href="/latihan" className="cbt-btn is-small absolute left-[334px] top-[107px] inline-flex w-[99px] items-center justify-center">
                  Latihan
                </Link>
              </>
            )}
            <span className="absolute bottom-[4px] left-[5px] text-[11px] text-[#1f3864]">PT. INTERNATIONAL TEST CENTER INDO</span>
            <span className="absolute bottom-[4px] right-[6px] text-[11px] text-[#1f3864]">Ver. CBTHB 1.2</span>
          </div>
        </div>
        <p className="max-w-[521px] text-center text-[12px] text-[#808080]">
          Simulasi: Authorization Key berupa 10 digit angka bebas, mis. 2386402114. Kode yang sama melanjutkan tes yang
          belum selesai.
        </p>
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
