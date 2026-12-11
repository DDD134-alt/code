import { useEffect, useRef, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { BrandMark, Logo } from "./Brand";

export type AuthView = "login" | "signup" | "activate" | "reset";
type LineIcon = ComponentType<{ name: string; size?: number }>;

const sample = {
  company: "HANBIT-2025",
  employee: "HB-24118",
  contact: "HB-23104",
  contactEmail: "contact@example.com",
  memberEmail: "member@example.com",
  verification: "246810",
};

const flows = {
  signup: {
    title: "임직원 회원가입", label: "EMPLOYEE SIGNUP", icon: "users",
    intro: "기업 코드와 사번으로 소속을 확인한 뒤 계정 정보를 입력해 주세요.",
    steps: ["소속 확인", "계정 설정", "완료"],
    actions: ["기업 및 임직원 정보 확인", "회원가입 완료"],
  },
  activate: {
    title: "최초 기업 담당자 계정 활성화", label: "COMPANY ACTIVATION", icon: "building",
    intro: "기업 등록 시 지정된 최초 담당자만 이 경로를 이용해 주세요.",
    steps: ["담당자 확인", "본인 확인", "비밀번호 설정", "완료"],
    actions: ["기업 및 담당자 정보 확인", "본인 확인 시연", "계정 활성화 완료"],
  },
  reset: {
    title: "비밀번호 찾기", label: "ACCOUNT RECOVERY", icon: "key",
    intro: "가입한 이메일을 확인한 뒤 새 비밀번호를 설정해 주세요.",
    steps: ["계정 확인", "인증 및 재설정", "완료"],
    actions: ["가입 이메일 확인", "비밀번호 재설정"],
  },
} as const;

const linkStyle = "inline-flex min-h-11 items-center gap-2 rounded-md font-bold text-[var(--brand)] hover:underline";
const actionStyle = "account-action relative flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-center font-bold text-white";
const panelStyle = "min-w-0 rounded-[22px] border border-[#e1dcef] bg-white p-5 sm:p-7";
const fieldStyle = "min-h-12 w-full min-w-0 rounded-[10px] border border-[#b8b2cc] bg-white px-3.5 py-2.5 font-normal placeholder:text-[#6d6582]";

function Field({ label, name, type = "text", placeholder, autoComplete, minLength, inputMode }: {
  label: string; name: string; type?: string; placeholder?: string; autoComplete?: string; minLength?: number; inputMode?: "numeric";
}) {
  return (
    <label className="grid gap-2 font-semibold">
      {label}
      <input className={fieldStyle} {...{ name, type, placeholder, autoComplete, minLength, inputMode }} required />
    </label>
  );
}

function Note({ children, Icon, icon = "shield" }: { children: ReactNode; Icon: LineIcon; icon?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-[var(--soft-blue)] p-3.5 text-[#3b315b]">
      <span className="mt-0.5 shrink-0 text-[var(--brand)]"><Icon name={icon} size={17} /></span>
      <div>{children}</div>
    </div>
  );
}

function PasswordFields() {
  return (
    <>
      <Field label="새 비밀번호" name="password" type="password" minLength={8} autoComplete="new-password" placeholder="8자 이상 입력해 주세요" />
      <Field label="비밀번호 확인" name="confirm" type="password" minLength={8} autoComplete="new-password" placeholder="비밀번호를 한 번 더 입력해 주세요" />
    </>
  );
}

function Login({ Icon, onLogin }: { Icon: LineIcon; onLogin: () => void }) {
  return (
    <div className="grid min-w-0 gap-4">
      <section className={`${panelStyle} account-card`} aria-labelledby="member-login">
        <div className="mb-5 flex items-start gap-3.5">
          <span className="account-icon"><Icon name="users" size={22} /></span>
          <div>
            <h1 id="member-login" className="text-[25px] leading-snug font-extrabold tracking-tight">일반 회원 로그인</h1>
            <p className="mt-1 text-[#514866]">이미 등록된 계정으로 로그인해 주세요.</p>
          </div>
        </div>
        <form className="grid gap-3.5" onSubmit={(event) => { event.preventDefault(); onLogin(); }}>
          <Field label="이메일 또는 아이디" name="username" placeholder="이메일 또는 아이디를 입력해 주세요" autoComplete="username" />
          <Field label="비밀번호" name="password" type="password" placeholder="비밀번호를 입력해 주세요" autoComplete="current-password" />
          <div className="-my-1 flex flex-wrap items-center justify-between gap-x-2">
            <label className="inline-flex min-h-11 items-center gap-2 text-[#514866]">
              <input type="checkbox" name="remember" className="size-4 accent-[var(--brand)]" /> 로그인 유지
            </label>
            <a className={linkStyle} href="#reset">비밀번호 찾기</a>
          </div>
          <button className={actionStyle} type="submit">로그인 시연 <Icon name="arrow" size={18} /></button>
          <p className="text-[#514866]">예시 정보로만 시연해 주세요. 로그인 상태는 저장되지 않습니다.</p>
        </form>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 border-t border-[#e8e4f2] pt-1 text-[#514866]">
          처음 이용하는 임직원인가요? <a className={linkStyle} href="#signup">회원가입</a>
        </div>
      </section>
      <section className={`${panelStyle} bg-[linear-gradient(120deg,#f5f1ff,var(--soft-blue))]`} aria-labelledby="first-contact">
        <div className="flex items-start gap-3.5">
          <span className="account-icon bg-white"><Icon name="building" size={22} /></span>
          <div>
            <h2 id="first-contact" className="text-lg font-extrabold tracking-tight">최초 기업 담당자 계정 활성화</h2>
            <p className="mt-1 text-[#514866]">기업 등록 시 지정된 최초 담당자라면, 기업 코드와 본인 정보를 확인하고 계정을 설정해 주세요.</p>
          </div>
        </div>
        <a className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-xl border border-[#ad9ce6] bg-white px-4 py-2 font-bold text-[var(--brand)] hover:bg-[#f4eeff]" href="#activate">
          계정 활성화 시작하기 <Icon name="arrow" size={18} />
        </a>
      </section>
    </div>
  );
}

function AccountFlow({ view, Icon }: { view: Exclude<AuthView, "login">; Icon: LineIcon }) {
  const config = flows[view];
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const last = config.steps.length - 1;
  const done = step === last;

  useEffect(() => { if (step > 0) stepHeading.current?.focus(); }, [step]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    if (step === 0 && view !== "reset") {
      if (value("company").toUpperCase() !== sample.company || value("identifier").toUpperCase() !== (view === "signup" ? sample.employee : sample.contact)) {
        return setError("시연용 기업 코드와 식별 정보가 일치하지 않습니다. 위 예시를 확인해 주세요.");
      }
    }
    if ((view === "activate" && step === 1) || (view === "reset" && step === 0)) {
      if (value("email").toLowerCase() !== (view === "activate" ? sample.contactEmail : sample.memberEmail)) {
        return setError("시연용 이메일과 일치하지 않습니다. 위 예시를 확인해 주세요.");
      }
    }
    if (step === 1 && view !== "signup" && value("code") !== sample.verification) {
      return setError("시연용 인증번호가 일치하지 않습니다.");
    }
    if (fields.has("password") && fields.get("password") !== fields.get("confirm")) {
      return setError("두 비밀번호가 일치하지 않습니다. 다시 입력해 주세요.");
    }
    setError("");
    setStep(step + 1);
  }

  return (
    <section className={`${panelStyle} account-card`} aria-labelledby="account-title">
      <a className={linkStyle} href="#login"><Icon name="back" size={18} /> 로그인으로 돌아가기</a>
      <div className="my-4">
        <span className="account-icon mb-3"><Icon name={config.icon} size={22} /></span>
        <p className="account-kicker mb-1.5">{config.label}</p>
        <h1 id="account-title" className="text-[26px] leading-snug font-extrabold tracking-tight sm:text-[30px]">{config.title}</h1>
        <p className="mt-1.5 text-[#514866]">{config.intro}</p>
      </div>
      <ol className="mb-5 grid grid-cols-2 gap-2 sm:flex">
        {config.steps.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className={`flex flex-1 items-center gap-1.5 rounded-lg px-2 py-2 font-semibold ${i === step ? "bg-[#eee8ff] text-[var(--brand)]" : "bg-[var(--bg)] text-[#514866]"}`}>
            <span aria-hidden="true">{i + 1}.</span> {label}
          </li>
        ))}
      </ol>
      {done ? (
        <div className="grid gap-4">
          <h2 ref={stepHeading} tabIndex={-1} className="text-xl font-extrabold">{view === "signup" ? "회원가입" : view === "activate" ? "계정 활성화" : "비밀번호 재설정"} 시연 완료</h2>
          <Note Icon={Icon}>모든 시연 단계를 마쳤습니다. 실제 계정이나 비밀번호는 생성·변경되지 않았습니다.</Note>
          <a className={actionStyle} href="#login">로그인으로 돌아가기 <Icon name="arrow" size={18} /></a>
        </div>
      ) : (
        <form key={step} onSubmit={submit} className="grid gap-4">
          <h2 ref={stepHeading} tabIndex={-1} className="text-lg font-extrabold">{config.steps[step]}</h2>
          {step === 0 && view !== "reset" && (
            <>
              <Note Icon={Icon}>시연용 기업 코드 <b>{sample.company}</b> · {view === "signup" ? "사번" : "담당자 식별번호"} <b>{view === "signup" ? sample.employee : sample.contact}</b></Note>
              <Field label="기업 코드" name="company" placeholder="기업 코드를 입력해 주세요" />
              <Field label={view === "signup" ? "사번" : "최초 담당자 식별번호"} name="identifier" placeholder={view === "signup" ? "사번을 입력해 주세요" : "담당자 식별번호를 입력해 주세요"} />
            </>
          )}
          {view === "signup" && step === 1 && (
            <>
              <Note Icon={Icon} icon="building"><b>예시 소속: 한빛테크놀로지</b><br />사번 {sample.employee} · 시연용 정보가 일치했습니다. 실제 소속 인증은 진행되지 않습니다.</Note>
              <Field label="이름" name="name" placeholder="예시 이름을 입력해 주세요" autoComplete="off" />
              <Field label="이메일" name="email" type="email" placeholder="name@example.com" autoComplete="off" />
              <PasswordFields />
              <label className="flex min-h-11 items-center gap-2 font-semibold">
                <input type="checkbox" required className="size-4 shrink-0 accent-[var(--brand)]" /> 시연용 이용약관에 동의합니다
              </label>
              <p className="-mt-2 text-[#514866]">시연용 이용약관: 이 화면에는 예시 정보만 입력해 주세요. 실제 계정은 만들어지지 않습니다.</p>
            </>
          )}
          {view === "activate" && step === 1 && (
            <>
              <Note Icon={Icon}><b>예시 최초 담당자: 한빛테크놀로지 · {sample.contact}</b><br />업무 이메일 {sample.contactEmail} · 인증번호 {sample.verification}. 실제 이메일은 발송되지 않습니다.</Note>
              <Field label="등록된 업무 이메일" name="email" type="email" placeholder="업무 이메일을 입력해 주세요" autoComplete="off" />
              <Field label="이메일 인증번호 (시연용)" name="code" inputMode="numeric" placeholder="예시 인증번호 6자리" />
            </>
          )}
          {view === "activate" && step === 2 && <PasswordFields />}
          {view === "reset" && step === 0 && (
            <>
              <Note Icon={Icon}>가입 이메일 예시: <b>{sample.memberEmail}</b></Note>
              <Field label="가입된 이메일" name="email" type="email" placeholder="가입한 이메일을 입력해 주세요" autoComplete="off" />
            </>
          )}
          {view === "reset" && step === 1 && (
            <>
              <Note Icon={Icon}>예시 계정이 일치했습니다. 시연용 인증번호 <b>{sample.verification}</b>을 입력하고 새 비밀번호를 설정해 주세요. 실제 재설정 메일은 발송되지 않습니다.</Note>
              <Field label="이메일 인증번호 (시연용)" name="code" inputMode="numeric" placeholder="예시 인증번호 6자리" />
              <PasswordFields />
            </>
          )}
          {error && <p role="alert" className="rounded-lg bg-[#fff0f1] p-3 font-semibold text-[#9c293d]">{error}</p>}
          <button className={actionStyle} type="submit">{config.actions[step]} <Icon name="arrow" size={18} /></button>
          {step > 0 && <button type="button" className={`${linkStyle} justify-self-start`} onClick={() => { setError(""); setStep(step - 1); }}><Icon name="back" size={16} /> 이전 단계</button>}
        </form>
      )}
    </section>
  );
}

export default function Auth({ view, Icon, onLogin, onPreview }: { view: AuthView; Icon: LineIcon; onLogin: () => void; onPreview: () => void }) {
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const heading = region.current?.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [view]);
  return (
    <div className="account-page flex min-h-screen flex-col text-sm leading-relaxed text-[var(--navy)]">
      <header className="border-b border-[#e9e4f4] bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-[1272px] flex-wrap items-center justify-between gap-x-5 px-5 py-2 sm:px-9">
          <a href="#login" aria-label="HEALTH•CARE 로그인" className="inline-flex min-h-11 items-center rounded-md"><Logo /></a>
          <button type="button" className={`${linkStyle} text-[#514866]`} onClick={onPreview}>대시보드 미리보기 <Icon name="arrow" size={16} /></button>
        </div>
      </header>
      <div role="main" className="mx-auto grid w-full max-w-[1272px] flex-1 content-center items-center gap-6 px-4 py-6 sm:px-8 min-[880px]:grid-cols-[minmax(0,1fr)_minmax(0,.94fr)] lg:gap-10">
        <aside className={`account-hero relative isolate flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-[#e4dff7] p-6 min-[880px]:min-h-[620px] min-[880px]:p-7 lg:min-h-[650px] lg:p-10 ${view === "login" ? "min-[880px]:self-stretch" : ""}`}>
          <p className="account-kicker flex items-center gap-2.5"><span className="h-0.5 w-5 bg-[var(--brand)]" /> CONNECTED HEALTH, BETTER LIFE</p>
          <h2 className="mt-4 text-[clamp(1.8rem,4vw,3.1rem)] leading-[1.23] font-extrabold tracking-[-.065em]">
            건강을 잇고,<br /><span className="account-accent">일상을 더 건강하게.</span>
          </h2>
          <p className="mt-4 max-w-[29rem] text-base leading-[1.8] text-[#514866]">임직원 건강검진부터 맞춤 사후관리까지,<br className="hidden sm:block" /> 기업 건강관리를 한곳에서 시작하세요.</p>
          <div aria-hidden="true" className="account-art relative my-4 hidden min-h-[245px] flex-1 place-items-center min-[880px]:grid">
            <svg viewBox="0 0 460 275" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
              <path d="M-14 190C67 190 67 70 140 70h18M290 194h30c73 0 72-98 149-98" stroke="#b6abeb" strokeWidth="1.2" strokeDasharray="4 5" />
              <ellipse cx="230" cy="140" rx="181" ry="103" transform="rotate(-15 230 140)" stroke="#b1a5ec" strokeOpacity=".67" />
              <ellipse cx="230" cy="140" rx="190" ry="81" transform="rotate(14 230 140)" stroke="#a5d3f5" />
              <circle cx="75" cy="196" r="5" fill="#7B5CFF" /><circle cx="390" cy="91" r="5" fill="#00D4FF" /><circle cx="91" cy="74" r="3" fill="#3988E8" />
            </svg>
            <div className="account-tile relative grid aspect-square w-[178px] rotate-[-8deg] place-items-center rounded-[36px] border border-white bg-white/80">
              <div className="rotate-[8deg]"><BrandMark size={122} /></div>
            </div>
            <span className="account-float absolute top-[22%] left-[2%]"><Icon name="heart" size={16} /> Connected Care</span>
            <span className="account-float absolute right-0 bottom-[16%]"><Icon name="sparkles" size={16} /> Health × Technology</span>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#d9d0ef] pt-4 min-[880px]:mt-0">
            {[["CARE", "사람 중심"], ["CONNECT", "건강의 연결"], ["SMART", "스마트 관리"]].map(([title, desc]) => (
              <div key={title} className="grid gap-0.5">
                <b className="font-[Inter,sans-serif] font-bold tracking-wider text-[var(--brand)]">{title}</b>
                <span className="text-[#514866]">{desc}</span>
              </div>
            ))}
          </div>
        </aside>
        <div ref={region} className="min-w-0">
          {view === "login" ? <Login Icon={Icon} onLogin={onLogin} /> : <AccountFlow key={view} view={view} Icon={Icon} />}
        </div>
      </div>
      <footer className="mx-auto flex w-full max-w-[1272px] flex-wrap justify-between gap-2 px-5 pb-5 text-[#514866] sm:px-9">
        <span>© {new Date().getFullYear()} HEALTH•CARE. All rights reserved.</span>
        <span className="inline-flex items-center gap-2"><Icon name="lock" size={16} /> 계정 화면 시연 · 입력 정보 저장 안 함</span>
      </footer>
    </div>
  );
}
