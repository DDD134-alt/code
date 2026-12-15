import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import Auth, { type AuthView } from "./Auth";
import { Logo } from "./Brand";
import {
  CompanyWorkspace,
  employeeLinks,
  examLinks,
  examMenuPage,
} from "./CompanyWorkspace";
import { useCompanyWorkspace } from "./companyModel";

type Role = "operator" | "company" | "manager" | "employee";
type Tone = "green" | "blue" | "orange" | "red" | "gray" | "purple";

const roleNames: Record<Role, string> = {
  operator: "서비스 운영자",
  company: "기업 담당자",
  manager: "보건관리자",
  employee: "임직원",
};

const permissionLinks = [
  ["permissions", "권한 설정"],
  ["permission-history", "변경 이력"],
] as const;

const menus: Record<
  Role,
  { id: string; label: string; icon: string; sub?: string[] }[]
> = {
  operator: [
    { id: "dashboard", label: "운영 대시보드", icon: "home" },
    {
      id: "companies",
      label: "기업 관리",
      icon: "building",
      sub: ["기업 목록", "기업 상세"],
    },
  ],
  company: [
    { id: "dashboard", label: "기업 대시보드", icon: "home" },
    {
      id: "employees",
      label: "임직원 관리",
      icon: "users",
    },
    {
      id: "exam-overview",
      label: "검진 관리",
      icon: "clipboard",
      sub: examLinks.map(([, label]) => label),
    },
    {
      id: "permissions",
      label: "권한 관리",
      icon: "shield",
    },
    { id: "company-code", label: "기업 코드 관리", icon: "key" },
  ],
  manager: [
    { id: "dashboard", label: "보건관리 대시보드", icon: "home" },
    { id: "results", label: "건강검진 결과", icon: "clipboard" },
    { id: "followup", label: "사후관리 대상자", icon: "heart" },
    { id: "notices", label: "건강관리 안내", icon: "send" },
    { id: "ai-review", label: "AI 분석 및 검토", icon: "sparkles" },
  ],
  employee: [
    { id: "dashboard", label: "나의 건강 홈", icon: "home" },
    { id: "health-history", label: "검진 결과 및 이력", icon: "chart" },
    { id: "my-notices", label: "사후관리 안내", icon: "mail" },
    { id: "ai-health", label: "AI 건강관리", icon: "sparkles" },
  ],
};

const iconPaths: Record<string, React.ReactNode> = {
  home: (
    <>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V5l8-3v19" />
      <path d="M12 9h8v12" />
      <path d="M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M2 21h20" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  key: (
    <>
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m11 12 9-9M17 6l3 3M14 9l3 3" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
  ),
  sparkles: (
    <>
      <path d="m12 3-1.2 3.2L8 7.5l2.8 1.3L12 12l1.2-3.2L16 7.5l-2.8-1.3L12 3ZM5 13l-.9 2.2L2 16l2.1.8L5 19l.9-2.2L8 16l-2.1-.8L5 13ZM19 14l-.9 2.2L16 17l2.1.8L19 20l.9-2.2L22 17l-2.1-.8L19 14Z" />
    </>
  ),
  send: (
    <>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 16 4-5 4 3 5-8" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M5 20h14" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  "file-pdf": (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M7 16h2a1.5 1.5 0 0 0 0-3H7v5m5-5v5h1a2.5 2.5 0 0 0 0-5zm5 5v-5h3" />
    </>
  ),
  "file-pen-line": (
    <>
      <path d="M12 20H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v4" />
      <path d="M14 2v6h6m-7 10 5-5 3 3-5 5-4 1z" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  trash: <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />,
};

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

export function Badge({
  children,
  tone = "green",
}: {
  children: React.ReactNode;
  tone?: Tone;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export function StatCard({
  label,
  value,
  unit = "",
  trend,
  icon,
  tone = "green",
}: {
  label: string;
  value: string;
  unit?: string;
  trend?: string;
  icon: string;
  tone?: Tone;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon name={icon} />
      </div>
      <div>
        <p>{label}</p>
        <strong>
          {value}
          <small>{unit}</small>
        </strong>
        {trend && <span className="trend">↑ {trend}</span>}
      </div>
    </div>
  );
}

export function Section({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`section ${className}`}>
      <div className="section-head">
        <div>
          <h3>{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function MiniBars({
  values = [42, 54, 48, 68, 72, 66, 84],
  labels = ["1월", "2월", "3월", "4월", "5월", "6월", "7월"],
}: {
  values?: number[];
  labels?: string[];
}) {
  return (
    <div className="mini-chart">
      {values.map((v, i) => (
        <div className="bar-col" key={i}>
          <div className="bar-track">
            <span style={{ height: `${v}%` }} />
          </div>
          <small>{labels[i]}</small>
        </div>
      ))}
    </div>
  );
}

const companies = [
  [
    "한빛테크놀로지",
    "OC-2025-0182",
    "서울특별시 강남구",
    "김은주",
    "2025.05.18",
    "활성",
  ],
  [
    "다온금융그룹",
    "OC-2025-0179",
    "서울특별시 영등포구",
    "이상민",
    "2025.05.12",
    "활성",
  ],
  [
    "세림바이오",
    "OC-2025-0164",
    "경기도 성남시",
    "박소연",
    "2025.04.28",
    "활성",
  ],
  [
    "아진모빌리티",
    "OC-2025-0148",
    "울산광역시 북구",
    "정재훈",
    "2025.04.02",
    "비활성",
  ],
  [
    "미래유통",
    "OC-2025-0132",
    "부산광역시 해운대구",
    "최유진",
    "2025.03.19",
    "활성",
  ],
];
const inviteStatuses = {
  failed: { label: "발송 실패", tone: "red" },
  unsent: { label: "미발송", tone: "gray" },
  sent: { label: "발송 완료", tone: "purple" },
} as const;
type InviteStatus = keyof typeof inviteStatuses;
const registrationFields = [
  { name: "companyName", label: "기업명" },
  { name: "businessNumber", label: "사업자등록번호" },
  { name: "contactName", label: "담당자 이름" },
  { name: "contactEmail", label: "담당자 이메일" },
  { name: "employeeNumber", label: "담당자 사원번호" },
] as const;
type Registration = Record<(typeof registrationFields)[number]["name"], string>;
type CompanyRecord = {
  row: string[];
  awaitingSignup: boolean;
  invite?: InviteStatus;
  registration?: Registration;
};
const seedCompanies: CompanyRecord[] = companies.map((row, index) => ({
  row,
  awaitingSignup: index < 3,
  invite: (["failed", "unsent", "sent"] as const)[index],
}));
const employees = [
  [
    "김민준",
    "HB-24118",
    "플랫폼개발팀",
    "minjun.kim@hanbit.co.kr",
    "임직원",
    "활성",
  ],
  [
    "이서연",
    "HB-23104",
    "인사운영팀",
    "seoyeon.lee@hanbit.co.kr",
    "기업 담당자",
    "활성",
  ],
  [
    "박지훈",
    "HB-22882",
    "서비스기획팀",
    "jihoon.park@hanbit.co.kr",
    "임직원",
    "활성",
  ],
  [
    "최하은",
    "HB-21431",
    "안전보건팀",
    "haeun.choi@hanbit.co.kr",
    "보건관리자",
    "활성",
  ],
  [
    "윤도현",
    "HB-19872",
    "재무관리팀",
    "dohyun.yoon@hanbit.co.kr",
    "임직원",
    "휴면",
  ],
];
const healthPeople = [
  [
    "김민준",
    "플랫폼개발팀",
    "2025.05.14",
    "혈압 · 간기능",
    "주의",
    "상담 예정",
  ],
  ["박지훈", "서비스기획팀", "2025.05.12", "혈당", "경계", "안내 발송"],
  ["정수빈", "영업1팀", "2025.05.09", "콜레스테롤 · BMI", "주의", "관리 중"],
  ["강현우", "생산관리팀", "2025.05.02", "간기능", "정상B", "확인 완료"],
  ["오지은", "브랜드팀", "2025.04.28", "빈혈", "경계", "검토 대기"],
];

// 보건관리 대시보드의 최근 발송 안내 예시 데이터
const recentHealthNotices = [
  ["김민준", "혈압 관리를 위한 건강 안내", "2025.05.21", "확인 완료"],
  ["박지훈", "혈당 관리를 위한 생활수칙", "2025.05.20", "확인 완료"],
  ["정수빈", "콜레스테롤 관리 안내", "2025.05.18", "미확인"],
  ["오지은", "빈혈 예방 식이 안내", "2025.05.16", "미확인"],
];

// 그래프의 상태별 인원은 전체 사후관리 대상자 수와 일치하도록 관리합니다.
const followupSummary = {
  total: 142,
  beforeNotice: 26,
  inProgress: 54,
  completed: 62,
};
const managementCompletionRate = followupSummary.total
  ? Math.round((followupSummary.completed / followupSummary.total) * 100)
  : 0;

function DataTable({
  headers,
  rows,
  onRow,
  actions = true,
}: {
  headers: string[];
  rows: string[][];
  onRow?: (row: string[]) => void;
  actions?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
            {actions && <th></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              onClick={() => onRow?.(row)}
              className={onRow ? "clickable" : ""}
            >
              {row.map((cell, j) => (
                <td key={j}>
                  {j === row.length - 1 ? (
                    <Badge
                      tone={
                        cell.includes("비활성") || cell.includes("휴면")
                          ? "gray"
                          : cell.includes("위험") || cell.includes("오류")
                            ? "red"
                            : cell.includes("경계") ||
                                cell.includes("주의") ||
                                cell.includes("검토 대기") ||
                                cell.includes("미확인")
                              ? "orange"
                              : cell.includes("대기")
                                ? "gray"
                                : cell.includes("관리")
                                  ? "blue"
                                  : "green"
                      }
                    >
                      {cell}
                    </Badge>
                  ) : (
                    cell
                  )}
                </td>
              ))}
              {actions && (
                <td>
                  <button className="icon-btn">
                    <Icon name="more" />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Toolbar({
  placeholder,
  onSearch,
  children,
}: {
  placeholder: string;
  onSearch?: (v: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="toolbar">
      <label className="search-box">
        <Icon name="search" />
        <input
          placeholder={placeholder}
          onChange={(e) => onSearch?.(e.target.value)}
        />
      </label>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <p>
          {eyebrow} <span>/</span> {title}
        </p>
        <h1>{title}</h1>
      </div>
      <div className="page-actions">{children}</div>
    </div>
  );
}

function Dashboard({
  role,
  navigate,
}: {
  role: "manager" | "employee";
  navigate: (p: string) => void;
}) {
  if (role === "manager") return <ManagerDashboard navigate={navigate} />;
  return <EmployeeDashboard navigate={navigate} />;
}

function InvitationList({
  records,
  onInvite,
}: {
  records: CompanyRecord[];
  onInvite: (code: string) => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  return (
    <Section title="초대 확인 필요">
      <p id="invite-preview-note" className="mb-2 text-sm text-(--muted)">
        미리보기에서는 실제 이메일이 발송되지 않습니다.
      </p>
      <ul
        ref={list}
        tabIndex={0}
        aria-label="기업별 초대 상태"
        aria-describedby="invite-preview-note"
        className="invite-list max-h-36 overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--brand)"
      >
        {records.map(({ row: [name, code], invite }) => {
          if (!invite) return null;
          const { label } = inviteStatuses[invite];
          const action = invite === "failed" ? "다시 보내기" : "초대 보내기";
          return (
            <li
              key={code}
              className="invite-row min-h-12 items-center gap-2 py-0.5"
            >
              <span
                className={`invite-status-icon invite-status-${invite}`}
                role="img"
                aria-label={label}
                title={label}
              >
                {invite === "failed" ? "×" : invite === "unsent" ? "…" : "✓"}
              </span>

              <b className="min-w-0 truncate text-sm" title={name}>
                {name}
              </b>

              <div className="text-right">
                {invite !== "sent" && (
                  <ActionButton
                    className={invite === "failed" ? "secondary" : "primary"}
                    aria-label={`${name} ${action}`}
                    onClick={() => {
                      list.current?.focus({ preventScroll: true });
                      onInvite(code);
                    }}
                  >
                    {action}
                  </ActionButton>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function OperatorDashboard({
  navigate,
  records,
  onInvite,
}: {
  navigate: (p: string) => void;
  records: CompanyRecord[];
  onInvite: (code: string) => void;
}) {
  const invitationQueue = records.filter(({ invite }) => invite);
  return (
    <>
      <PageHeader title="서비스 운영 대시보드" eyebrow="홈">
        <button
          className="primary"
          onClick={() => navigate("register-company")}
        >
          <Icon name="plus" /> 기업 등록
        </button>
      </PageHeader>
      <div className="stats operator-stats">
        {[
          { label: "등록 기업", count: records.length, icon: "building" },
          {
            label: "기업 대기",
            count: records.filter((record) => record.awaitingSignup).length,
            icon: "users",
          },
          {
            label: "초대 확인 필요",
            count: invitationQueue.filter(({ invite }) => invite !== "sent")
              .length,
            icon: "mail",
          },
        ].map(({ label, count, icon }) => (
          <StatCard
            key={label}
            label={label}
            value={count.toLocaleString("ko-KR")}
            unit="개"
            icon={icon}
          />
        ))}
      </div>
      <div className="grid two">
        <Section
          title="기업 이용 현황"
          action={
            <button className="text-btn">
              상세보기 <Icon name="chevron" size={14} />
            </button>
          }
        >
          <div className="chart-summary">
            <div>
              <strong>37,294</strong>
              <span>이번 달 활성 이용자</span>
            </div>
            <Badge tone="green">전월 대비 +4.2%</Badge>
          </div>
          <MiniBars />
        </Section>
        <InvitationList records={invitationQueue} onInvite={onInvite} />
      </div>
      <Section
        title="최근 등록 기업"
        action={
          <button className="text-btn" onClick={() => navigate("companies")}>
            전체보기 <Icon name="chevron" size={14} />
          </button>
        }
      >
        <DataTable
          headers={[
            "기업명",
            "기업 코드",
            "소재지",
            "담당자",
            "등록일",
            "상태",
          ]}
          rows={records.slice(0, 4).map(({ row }) => row)}
          onRow={() => navigate("companies")}
        />
      </Section>
    </>
  );
}

function CompanyDashboard({ navigate }: { navigate: (p: string) => void }) {
  return (
    <>
      <PageHeader title="기업 관리 대시보드" eyebrow="한빛테크놀로지">
        <button className="primary" onClick={() => navigate("employees")}>
          <Icon name="plus" /> 임직원 추가
        </button>
      </PageHeader>
      <div className="stats">
        <StatCard
          label="전체 임직원"
          value="1,248"
          unit="명"
          icon="users"
          trend="이번 달 24명"
        />
        <StatCard
          label="활성 계정"
          value="1,186"
          unit="명"
          icon="shield"
          tone="blue"
        />
        <StatCard
          label="기업 담당자"
          value="6"
          unit="명"
          icon="key"
          tone="purple"
        />
        <StatCard
          label="보건관리자"
          value="4"
          unit="명"
          icon="heart"
          tone="orange"
        />
      </div>
      <div className="grid split">
        <Section title="계정 활성화 현황">
          <div className="progress-row">
            <div>
              <strong>95.0%</strong>
              <span>전체 계정 활성화율</span>
            </div>
            <div
              style={{
                boxShadow: "rgba(0, 0, 0, 0) 0px 0px 0px 0px",
                borderWidth: "0px",
                borderColor: "rgba(0, 0, 0, 0)",
                borderStyle: "none",
                width: "100px",
                height: "100px",
              }}
              className="ring"
            >
              <span>95%</span>
            </div>
          </div>
          <div className="progress-legend">
            <span>
              <i className="dot green" />
              활성 1,186명
            </span>
            <span>
              <i className="dot gray" />
              미인증 42명
            </span>
            <span>
              <i className="dot orange" />
              휴면 20명
            </span>
          </div>
        </Section>
        <Section title="이번 달 임직원 등록">
          <div className="chart-summary">
            <div>
              <strong>24</strong>
              <span>신규 등록</span>
            </div>
            <Badge>전월 대비 +9.1%</Badge>
          </div>
          <MiniBars
            values={[25, 42, 34, 55, 48, 65, 72]}
            labels={["1주", "2주", "3주", "4주", "", "", ""]}
          />
        </Section>
      </div>
      <Section
        title="최근 등록 임직원"
        action={
          <button className="text-btn" onClick={() => navigate("employees")}>
            전체보기 <Icon name="chevron" size={14} />
          </button>
        }
      >
        <DataTable
          headers={["이름", "사번", "부서", "이메일", "권한", "상태"]}
          rows={employees.slice(0, 4)}
          onRow={() => navigate("employees")}
        />
      </Section>
    </>
  );
}

function ManagerDashboard({ navigate }: { navigate: (p: string) => void }) {
  return (
    <>
      <PageHeader title="보건관리 대시보드" eyebrow="한빛테크놀로지">
        <Badge tone="purple">제안 기능</Badge>
      </PageHeader>
      <div className="notice privacy">
        <Icon name="lock" />
        <div>
          <b>민감정보 보호 안내</b>
          <span>
            건강정보는 업무상 허용된 대상과 항목만 조회할 수 있으며 모든 조회
            이력이 기록됩니다.
          </span>
        </div>
      </div>
      <div className="stats">
        <StatCard
          label="올해 검진 대상자"
          value="1,032"
          unit="명"
          icon="users"
        />
        <StatCard
          label="추출 확인 필요"
          value="86"
          unit="건"
          icon="clipboard"
          tone="orange"
        />
        <StatCard
          label="사후관리 대상"
          value={String(followupSummary.total)}
          unit="명"
          icon="heart"
          tone="red"
        />
        <StatCard
          label="관리 완료율"
          value={String(managementCompletionRate)}
          unit="%"
          icon="shield"
          tone="blue"
          trend="전월 대비 7%"
        />
      </div>
      <div className="grid two">
        <Section
          title="사후관리 진행 현황"
          action={
            <button className="text-btn" onClick={() => navigate("followup")}>
              전체보기 <Icon name="chevron" size={14} />
            </button>
          }
        >
          <div className="stacked">
            <span
              style={{
                width: `${(followupSummary.beforeNotice / followupSummary.total) * 100}%`,
              }}
            />
            <span
              style={{
                width: `${(followupSummary.inProgress / followupSummary.total) * 100}%`,
              }}
            />
            <span
              style={{
                width: `${(followupSummary.completed / followupSummary.total) * 100}%`,
              }}
            />
          </div>
          <div className="progress-legend">
            <span>
              <i className="dot orange" />
              안내 발송 전 {followupSummary.beforeNotice}명
            </span>
            <span>
              <i className="dot blue" />
              관리 중 {followupSummary.inProgress}명
            </span>
            <span>
              <i className="dot green" />
              관리 완료 {followupSummary.completed}명
            </span>
          </div>
        </Section>
        <Section title="AI 검토 대기">
          <div className="ai-card">
            <div className="ai-orb">
              <Icon name="sparkles" />
            </div>
            <div>
              <b>새로운 AI 요약 12건</b>
              <p>건강관리 안내문을 검토하고 임직원에게 전달해 주세요.</p>
            </div>
            <button className="soft-btn" onClick={() => navigate("ai-review")}>
              검토 시작
            </button>
          </div>
        </Section>
      </div>
      <Section
        title="최근 건강관리 안내"
        action={
          <button className="text-btn" onClick={() => navigate("notices")}>
            전체보기 <Icon name="chevron" size={14} />
          </button>
        }
      >
        <DataTable
          headers={["대상자", "안내 제목", "발송일", "임직원 확인 여부"]}
          rows={recentHealthNotices}
          onRow={() => navigate("notices")}
        />
      </Section>
    </>
  );
}

function EmployeeDashboard({ navigate }: { navigate: (p: string) => void }) {
  return (
    <>
      <PageHeader title="나의 건강 홈" eyebrow="홈">
        <Badge tone="green">2025년 검진 완료</Badge>
      </PageHeader>
      <div className="welcome">
        <div>
          <span>안녕하세요, 김민준 님</span>
          <h2>오늘도 건강한 하루를 시작하세요.</h2>
          <p>최근 검진 결과를 바탕으로 맞춤 건강 정보를 준비했어요.</p>
        </div>
        <div className="health-score">
          <div className="score-ring">
            <strong>82</strong>
            <small>건강점수</small>
          </div>
          <span>
            지난해보다 <b>4점 상승</b>했어요
          </span>
        </div>
      </div>
      <div className="grid employee-grid">
        <Section
          title="최근 건강검진 결과"
          action={
            <button
              className="text-btn"
              onClick={() => navigate("health-history")}
            >
              결과 상세 <Icon name="chevron" size={14} />
            </button>
          }
        >
          <div className="exam-date">
            <Badge tone="blue">2025.05.14</Badge>
            <span>서울한빛검진센터</span>
          </div>
          <div className="health-metrics">
            <div>
              <span>혈압</span>
              <strong>128/82</strong>
              <Badge tone="orange">경계</Badge>
            </div>
            <div>
              <span>공복혈당</span>
              <strong>96</strong>
              <Badge>정상</Badge>
            </div>
            <div>
              <span>BMI</span>
              <strong>24.1</strong>
              <Badge tone="blue">정상B</Badge>
            </div>
          </div>
        </Section>
        <Section title="건강관리 안내">
          <div className="message-preview">
            <div className="avatar health">
              <Icon name="heart" />
            </div>
            <div>
              <b>최하은 보건관리자</b>
              <small>오늘 오전 10:24</small>
              <p>혈압 관리와 관련된 맞춤 안내가 도착했어요.</p>
            </div>
          </div>
          <button className="full-btn" onClick={() => navigate("my-notices")}>
            안내 확인하기
          </button>
        </Section>
      </div>
      <div className="quick-links">
        <button
          className="ai-health-wide"
          onClick={() => navigate("ai-health")}
        >
          <span className="quick-icon purple">
            <Icon name="sparkles" />
          </span>
          <span>
            <b>AI 건강관리</b>
            <small>내 검진 결과에 대해 질문하기</small>
          </span>
          <Icon name="chevron" />
        </button>
      </div>
    </>
  );
}

function CompaniesPage({
  openModal,
  toast,
  records,
  onRegister,
}: {
  openModal: (type: string, data?: string[]) => void;
  toast: (s: string) => void;
  records: CompanyRecord[];
  onRegister: () => void;
}) {
  const [query, setQuery] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);
  const rows = records
    .map(({ row }) => row)
    .filter(
      (r) =>
        (!query || r.join(" ").includes(query)) &&
        (!activeOnly || r[5] === "활성"),
    );
  return (
    <>
      <PageHeader title="기업 관리" eyebrow="기업 및 계정 관리">
        <button
          className="secondary"
          onClick={() => toast("기업 목록을 CSV 파일로 내려받았습니다.")}
        >
          <Icon name="download" /> 내보내기
        </button>
        <button className="primary" onClick={onRegister}>
          <Icon name="plus" /> 기업 등록
        </button>
      </PageHeader>
      <Section title="등록 기업 목록">
        <Toolbar placeholder="기업명 또는 기업 코드 검색" onSearch={setQuery}>
          <select onChange={(e) => setActiveOnly(e.target.value === "active")}>
            <option>전체 상태</option>
            <option value="active">활성</option>
            <option>비활성</option>
          </select>
          <span className="result-count">
            총 <b>{rows.length}</b>개 기업
          </span>
        </Toolbar>
        <DataTable
          headers={[
            "기업명",
            "기업 코드",
            "소재지",
            "최초 담당자",
            "등록일",
            "상태",
          ]}
          rows={rows}
          onRow={(r) => openModal("companyDetail", r)}
        />
        <Pagination />
      </Section>
    </>
  );
}

function CompanyRegister({
  onCancel,
  onRegister,
}: {
  onCancel: () => void;
  onRegister: (registration: Registration) => string;
}) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Registration>();
  const [code, setCode] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const steps = [
    ["기업 정보", "기본 정보를 입력합니다", "기업 기본 정보"],
    ["최초 담당자", "관리자를 지정합니다", "최초 담당자 지정"],
    ["등록 완료", "기업 코드를 확인합니다", "등록 완료"],
  ];
  useEffect(() => {
    stage.current?.focus({ preventScroll: true });
  }, [step]);
  return (
    <>
      <PageHeader title="기업 등록" eyebrow="기업 관리">
        <Badge tone="blue">필수 정보 입력</Badge>
      </PageHeader>
      <div className="form-layout">
        <div className="steps">
          {steps.map(([label, description], index) => (
            <div
              key={label}
              className={step === index ? "active" : ""}
              aria-current={step === index ? "step" : undefined}
            >
              <span>{index + 1}</span>
              <b>{label}</b>
              <small>{description}</small>
            </div>
          ))}
        </div>
        <div
          ref={stage}
          tabIndex={-1}
          role="group"
          aria-label={steps[step][2]}
          className="min-w-0 focus:outline-none"
        >
          <Section title={steps[step][2]}>
            {step === 0 ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  setDraft(
                    Object.fromEntries(
                      registrationFields.map(({ name }) => [
                        name,
                        String(data.get(name) ?? "").trim(),
                      ]),
                    ) as Registration,
                  );
                  setStep(1);
                }}
              >
                <div className="form-grid company-registration-fields">
                  {registrationFields.map(({ name, label }) => (
                    <Field
                      key={name}
                      name={name}
                      label={label}
                      placeholder={`${label}${name === "businessNumber" || name === "employeeNumber" ? "를" : "을"} 입력해 주세요.`}
                      type={name === "contactEmail" ? "email" : "text"}
                      pattern={name === "contactEmail" ? undefined : ".*\\S.*"}
                      defaultValue={draft?.[name]}
                      required
                    />
                  ))}
                </div>
                <div className="form-footer flex-wrap">
                  <ActionButton className="secondary" onClick={onCancel}>
                    취소
                  </ActionButton>
                  <ActionButton className="primary" type="submit">
                    다음: 최초 담당자 지정 <Icon name="chevron" />
                  </ActionButton>
                </div>
              </form>
            ) : step === 1 && draft ? (
              <>
                <dl className="space-y-3 break-all text-sm">
                  {registrationFields.slice(2).map(({ name, label }) => (
                    <div key={name}>
                      <dt className="font-semibold text-(--muted)">{label}</dt>
                      <dd>{draft[name]}</dd>
                    </div>
                  ))}
                </dl>
                <div className="form-footer flex-wrap">
                  <ActionButton
                    className="secondary"
                    onClick={() => setStep(0)}
                  >
                    이전
                  </ActionButton>
                  <ActionButton
                    className="primary"
                    onClick={() => {
                      setCode(onRegister(draft));
                      setStep(2);
                    }}
                  >
                    등록 완료
                  </ActionButton>
                </div>
              </>
            ) : (
              <>
                <p className="break-all text-sm">
                  {draft?.companyName}의 기업 등록이 완료되었습니다.
                </p>
                <div className="generated-code flex-wrap">
                  <span className="mr-3 text-sm text-(--muted)">기업 코드</span>
                  <strong>{code}</strong>
                </div>
                <p className="text-sm text-(--muted)">
                  등록 정보는 현재 세션에만 유지됩니다. 초대는 대시보드에서
                  관리할 수 있습니다.
                </p>
                <div className="form-footer">
                  <ActionButton className="primary" onClick={onCancel}>
                    확인
                  </ActionButton>
                </div>
              </>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}

function EmployeesPage({
  openModal,
  toast,
}: {
  openModal: (type: string, data?: string[]) => void;
  toast: (s: string) => void;
}) {
  const [query, setQuery] = useState("");
  const rows = employees.filter(
    (r) => !query || r.join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHeader title="임직원 관리" eyebrow="조직 및 계정">
        <button className="secondary" onClick={() => openModal("upload")}>
          <Icon name="upload" /> 엑셀 일괄 등록
        </button>
        <button className="primary" onClick={() => openModal("employee")}>
          <Icon name="plus" /> 임직원 추가
        </button>
      </PageHeader>
      <div className="tabs">
        <button className="active">
          임직원 목록 <span>1,248</span>
        </button>
        <button>
          일괄 등록 이력 <span>8</span>
        </button>
      </div>
      <Section title="전체 임직원">
        <Toolbar
          placeholder="이름, 사번, 부서 또는 이메일 검색"
          onSearch={setQuery}
        >
          <select>
            <option>전체 부서</option>
            <option>플랫폼개발팀</option>
            <option>인사운영팀</option>
          </select>
          <select>
            <option>전체 상태</option>
            <option>활성</option>
            <option>휴면</option>
          </select>
        </Toolbar>
        <DataTable
          headers={["이름", "사번", "부서", "이메일", "권한", "상태"]}
          rows={rows}
          onRow={(r) => openModal("employeeDetail", r)}
        />
        <Pagination />
      </Section>
    </>
  );
}

function PermissionsPage({
  toast,
  page,
  navigate,
}: {
  toast: (s: string) => void;
  page: string;
  navigate: (p: string) => void;
}) {
  const [roles, setRoles] = useState<Record<number, string>>({
    0: "임직원",
    1: "기업 담당자",
    2: "임직원",
    3: "보건관리자",
    4: "임직원",
  });
  return (
    <>
      <PageHeader title="권한 관리" eyebrow="조직 및 계정">
        <div className="secure-label">
          <Icon name="shield" /> 권한 변경 이력 자동 기록
        </div>
      </PageHeader>
      <div className="tabs">
        {permissionLinks.map(([id, label]) => (
          <ActionButton
            key={id}
            className={page === id ? "active" : ""}
            aria-pressed={page === id}
            onClick={() => navigate(id)}
          >
            {label}
          </ActionButton>
        ))}
      </div>
      {page === "permissions" ? (
        <Section title="임직원별 권한">
          <Toolbar placeholder="이름, 사번 검색">
            <select>
              <option>전체 권한</option>
              <option>기업 담당자</option>
              <option>보건관리자</option>
            </select>
          </Toolbar>
          <div className="permission-list">
            {employees.map((r, i) => (
              <div className="permission-row" key={r[1]}>
                <div className="avatar">{r[0].slice(0, 1)}</div>
                <div className="person">
                  <b>{r[0]}</b>
                  <span>
                    {r[2]} · {r[1]}
                  </span>
                </div>
                <div className="role-select">
                  <span>현재 권한</span>
                  <select
                    value={roles[i]}
                    onChange={(e) => {
                      setRoles({ ...roles, [i]: e.target.value });
                      toast(
                        `${r[0]} 님의 권한을 ${e.target.value}(으)로 변경했습니다.`,
                      );
                    }}
                  >
                    <option>임직원</option>
                    <option>기업 담당자</option>
                    <option>보건관리자</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </Section>
      ) : (
        <Section title="최근 권한 변경 이력">
          <DataTable
            headers={["변경 대상", "변경 내용", "처리자", "변경 일시", "결과"]}
            rows={[
              [
                "최하은",
                "임직원 → 보건관리자",
                "이서연",
                "2025.05.20 14:32",
                "완료",
              ],
              [
                "이서연",
                "임직원 → 기업 담당자",
                "관리자",
                "2025.05.18 09:12",
                "완료",
              ],
              [
                "김도윤",
                "기업 담당자 → 임직원",
                "이서연",
                "2025.05.11 16:48",
                "완료",
              ],
            ]}
            actions={false}
          />
        </Section>
      )}
    </>
  );
}

function CompanyCodePage({ toast }: { toast: (s: string) => void }) {
  return (
    <>
      <PageHeader title="기업 코드 관리" eyebrow="조직 및 계정" />
      <div className="code-page">
        <div className="code-hero">
          <div className="code-icon">
            <Icon name="key" size={30} />
          </div>
          <Badge tone="green">사용 가능</Badge>
          <p>한빛테크놀로지 기업 코드</p>
          <div className="big-code">HANBIT-2025</div>
          <button
            className="primary"
            onClick={() => {
              navigator.clipboard?.writeText("HANBIT-2025");
              toast("기업 코드가 복사되었습니다.");
            }}
          >
            <Icon name="copy" /> 코드 복사
          </button>
        </div>
        <Section title="회원가입용 기업 코드 안내">
          <div className="guide-steps">
            <div>
              <span>1</span>
              <p>
                <b>코드 공유</b>임직원에게 기업 코드를 안전하게 공유해 주세요.
              </p>
            </div>
            <div>
              <span>2</span>
              <p>
                <b>소속 기업 확인</b>회원가입 첫 단계에서 코드를 입력하면
                기업명이 표시됩니다.
              </p>
            </div>
            <div>
              <span>3</span>
              <p>
                <b>가입 완료</b>본인 인증 후 한빛테크놀로지 소속으로 가입됩니다.
              </p>
            </div>
          </div>
          <div className="notice">
            <Icon name="lock" />
            <span>
              기업 코드는 소속 임직원에게만 공유해 주세요. 외부 노출이 의심되면
              고객센터에 문의해 주세요.
            </span>
          </div>
        </Section>
      </div>
    </>
  );
}

function HealthResults({
  openModal,
}: {
  openModal: (type: string, data?: string[]) => void;
}) {
  const [tab, setTab] = useState("all");
  const rows = healthPeople.filter(
    (r) =>
      tab === "all" ||
      (tab === "attention"
        ? ["주의", "경계"].includes(r[4])
        : r[4] === "정상B"),
  );
  return (
    <>
      <PageHeader title="건강검진 결과 관리" eyebrow="검진 관리">
        <Badge tone="purple">제안 기능</Badge>
      </PageHeader>
      <div className="notice privacy">
        <Icon name="lock" />
        <div>
          <b>조회 범위: 2025년 정기검진 · 사후관리 동의자</b>
          <span>개별 건강정보 열람 시 접근 이력이 기록됩니다.</span>
        </div>
      </div>
      <div className="tabs">
        <button
          className={tab === "all" ? "active" : ""}
          onClick={() => setTab("all")}
        >
          전체 1,032
        </button>
        <button
          className={tab === "attention" ? "active" : ""}
          onClick={() => setTab("attention")}
        >
          관리 필요 86
        </button>
        <button
          className={tab === "normal" ? "active" : ""}
          onClick={() => setTab("normal")}
        >
          정상B 214
        </button>
      </div>
      <Section title="검진 결과">
        <Toolbar placeholder="이름 또는 부서 검색">
          <select>
            <option>2025년</option>
            <option>2024년</option>
          </select>
          <select>
            <option>전체 건강 상태</option>
            <option>주의</option>
            <option>경계</option>
          </select>
        </Toolbar>
        <DataTable
          headers={[
            "대상자",
            "부서",
            "검진일",
            "관리 필요 항목",
            "종합 소견",
            "진행 상태",
          ]}
          rows={rows}
          onRow={(r) => openModal("healthDetail", r)}
        />
        <Pagination />
      </Section>
    </>
  );
}

function FollowupPage({
  openModal,
}: {
  openModal: (type: string, data?: string[]) => void;
}) {
  return (
    <>
      <PageHeader title="사후관리 대상자" eyebrow="사후관리">
        <Badge tone="purple">제안 기능</Badge>
      </PageHeader>
      <div className="stats compact">
        <StatCard label="전체 대상자" value="142" unit="명" icon="users" />
        <StatCard
          label="검토 대기"
          value="26"
          unit="명"
          icon="clipboard"
          tone="orange"
        />
        <StatCard
          label="관리 중"
          value="54"
          unit="명"
          icon="heart"
          tone="blue"
        />
        <StatCard label="관리 완료" value="62" unit="명" icon="shield" />
      </div>
      <Section title="사후관리 대상자 목록">
        <Toolbar placeholder="이름, 부서, 관리 항목 검색">
          <select>
            <option>전체 진행 상태</option>
            <option>상담 예정</option>
            <option>관리 중</option>
          </select>
        </Toolbar>
        <DataTable
          headers={[
            "대상자",
            "부서",
            "검진일",
            "관리 필요 항목",
            "건강 상태",
            "진행 상태",
          ]}
          rows={healthPeople}
          onRow={(r) => openModal("followupDetail", r)}
        />
        <Pagination />
      </Section>
    </>
  );
}

function AIReview({ toast }: { toast: (s: string) => void }) {
  const [text, setText] = useState(
    "김민준 님, 이번 건강검진에서 혈압이 정상 범위보다 다소 높게 확인되었습니다. 규칙적인 유산소 운동과 저염식 식단을 권장드리며, 3개월 후 재측정을 안내드립니다.",
  );
  return (
    <>
      <PageHeader title="AI 분석 및 검토" eyebrow="사후관리">
        <Badge tone="purple">AI 초안 · 검토 필요</Badge>
      </PageHeader>
      <div className="review-layout">
        <aside className="review-list">
          <h3>
            검토 대기 <span>12</span>
          </h3>
          {healthPeople.slice(0, 4).map((r, i) => (
            <button className={i === 0 ? "active" : ""} key={r[0]}>
              <div className="avatar">{r[0][0]}</div>
              <span>
                <b>{r[0]}</b>
                <small>{r[3]}</small>
              </span>
              <Badge tone={i ? "gray" : "orange"}>
                {i ? "대기" : "검토 중"}
              </Badge>
            </button>
          ))}
        </aside>
        <div className="review-main">
          <div className="review-top">
            <div>
              <span>AI 건강검진 요약</span>
              <h2>
                김민준 <small>플랫폼개발팀 · HB-24118</small>
              </h2>
            </div>
            <button className="icon-btn">
              <Icon name="more" />
            </button>
          </div>
          <div className="ai-summary">
            <div className="ai-orb">
              <Icon name="sparkles" />
            </div>
            <div>
              <b>AI 분석 요약</b>
              <p>
                혈압 수치가 전년 대비 상승했으며 수축기 혈압이 경계 범위입니다.
                간기능 수치는 정상 범위지만 생활습관 개선과 추적 관찰을
                권장합니다.
              </p>
              <div>
                <Badge tone="orange">혈압 관리 필요</Badge>
                <Badge tone="blue">3개월 후 재측정</Badge>
              </div>
            </div>
          </div>
          <label className="editor-label">
            건강관리 안내문{" "}
            <span>AI 초안을 검토하고 필요한 내용을 수정해 주세요.</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <div className="sources">
            <b>참고 정보 및 출처</b>
            <a>대한고혈압학회 고혈압 진료지침 2024</a>
            <a>국가건강정보포털 · 고혈압 예방과 관리</a>
          </div>
          <div className="form-footer">
            <button className="secondary">임시 저장</button>
            <button
              className="primary"
              onClick={() =>
                toast(
                  "검토가 완료되어 안내문이 전달 대기 상태로 변경되었습니다.",
                )
              }
            >
              <Icon name="send" /> 검토 완료 및 전달 대기
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

type HealthSubmission = {
  name: string;
  department: string;
  file: string;
  date: string;
  status: string;
  fileUrl?: string;
  rejectReason?: string;
};

type EmployeeReport = {
  file: string;
  fileUrl: string;
  status: "작성 중" | "검토 대기" | "반려" | "승인 완료";
  rejectReason?: string;
};

function NoticesPage({
  employee = false,
  submissions,
  onUpdateSubmission,
}: {
  employee?: boolean;
  submissions: HealthSubmission[];
  onUpdateSubmission: (index: number, status: string, reason?: string) => void;
}) {
  const [selected, setSelected] = useState(0);
  const [activeTab, setActiveTab] = useState<"notices" | "submissions">(
    "notices",
  );
  const [selectedSubmission, setSelectedSubmission] = useState<number | null>(
    null,
  );
  const [rejectReason, setRejectReason] = useState("");
  const notices = [
    {
      title: "혈압 관리를 위한 건강 안내",
      date: "2025.05.21",
      status: "확인 필요",
      body: "최근 건강검진에서 혈압 수치가 정상 범위보다 다소 높게 확인되었습니다. 일주일에 3회 이상 가벼운 유산소 운동을 하고, 국물과 가공식품 섭취를 줄여보세요.",
    },
    {
      title: "정기검진 결과 확인 안내",
      date: "2025.05.16",
      status: "확인 완료",
      body: "2025년 정기 건강검진 결과가 등록되었습니다. 주요 수치와 전년 대비 변화를 확인해 주세요.",
    },
    {
      title: "건강 상담 일정 안내",
      date: "2025.04.02",
      status: "확인 완료",
      body: "보건관리자와의 건강 상담 일정이 확정되었습니다.",
    },
  ];
  if (employee)
    return (
      <>
        <PageHeader title="사후관리 안내" eyebrow="나의 건강">
          <Badge tone="purple">제안 기능</Badge>
        </PageHeader>
        <div className="messages-layout">
          <Section title="받은 건강관리 안내" className="message-list">
            {notices.map((n, i) => (
              <button
                className={selected === i ? "active" : ""}
                onClick={() => setSelected(i)}
                key={n.title}
              >
                <div>
                  <b>{n.title}</b>
                  <span>{n.date}</span>
                </div>
                <Badge tone={i === 0 ? "orange" : "gray"}>{n.status}</Badge>
              </button>
            ))}
          </Section>
          <Section title={notices[selected].title}>
            <div className="letter">
              <div className="letter-meta">
                <div className="avatar health">
                  <Icon name="heart" />
                </div>
                <div>
                  <b>최하은 보건관리자</b>
                  <span>안전보건팀 · {notices[selected].date}</span>
                </div>
              </div>
              <p>{notices[selected].body}</p>
              <div className="care-checks">
                <b>이번 주 실천 목표</b>
                <label>
                  <input type="checkbox" /> 하루 30분 걷기
                </label>
                <label>
                  <input type="checkbox" /> 국물은 절반만 먹기
                </label>
                <label>
                  <input type="checkbox" /> 주 2회 혈압 기록하기
                </label>
              </div>
            </div>
          </Section>
        </div>
      </>
    );

  const selectedFile =
    selectedSubmission === null ? null : submissions[selectedSubmission];
  const updateSubmission = (status: string) => {
    if (selectedSubmission === null) return;
    onUpdateSubmission(
      selectedSubmission,
      status,
      status === "반려" ? rejectReason : undefined,
    );
    setSelectedSubmission(null);
    setRejectReason("");
  };

  return (
    <>
      <PageHeader title="건강관리 안내 및 제출 확인" eyebrow="사후관리">
        {activeTab === "notices" && (
          <button className="primary">
            <Icon name="plus" /> 안내문 작성
          </button>
        )}
      </PageHeader>
      <div className="tabs" role="tablist" aria-label="건강관리 업무">
        <button
          className={activeTab === "notices" ? "active" : ""}
          onClick={() => setActiveTab("notices")}
          role="tab"
          aria-selected={activeTab === "notices"}
        >
          안내 발송
        </button>
        <button
          className={activeTab === "submissions" ? "active" : ""}
          onClick={() => setActiveTab("submissions")}
          role="tab"
          aria-selected={activeTab === "submissions"}
        >
          결과지 제출 확인{" "}
          <span>
            {submissions.filter((item) => item.status === "검토 대기").length}
          </span>
        </button>
      </div>
      {activeTab === "notices" ? (
        <>
          <div className="stats compact">
            <StatCard label="이번 달 발송" value="64" unit="건" icon="send" />
            <StatCard
              label="확인 완료"
              value="51"
              unit="건"
              icon="shield"
              tone="blue"
            />
            <StatCard
              label="확인 대기"
              value="13"
              unit="건"
              icon="mail"
              tone="orange"
            />
            <StatCard
              label="확인율"
              value="79.7"
              unit="%"
              icon="chart"
              tone="purple"
            />
          </div>
          <Section title="전달한 안내문">
            <DataTable
              headers={[
                "대상자",
                "부서",
                "안내 제목",
                "전달 날짜",
                "전달 상태",
                "관리 상태",
              ]}
              rows={[
                [
                  "김민준",
                  "플랫폼개발팀",
                  "혈압 관리를 위한 건강 안내",
                  "2025.05.21",
                  "전달 완료",
                  "확인 대기",
                ],
                [
                  "박지훈",
                  "서비스기획팀",
                  "혈당 관리 생활수칙",
                  "2025.05.20",
                  "확인 완료",
                  "관리 중",
                ],
                [
                  "정수빈",
                  "영업1팀",
                  "콜레스테롤 관리 안내",
                  "2025.05.18",
                  "확인 완료",
                  "관리 중",
                ],
                [
                  "오지은",
                  "브랜드팀",
                  "빈혈 예방 식이 안내",
                  "2025.05.16",
                  "전달 완료",
                  "확인 대기",
                ],
              ]}
            />
          </Section>
        </>
      ) : (
        <>
          <div className="stats compact">
            <StatCard
              label="제출된 결과지"
              value={String(submissions.length)}
              unit="건"
              icon="clipboard"
            />
            <StatCard
              label="검토 대기"
              value={String(
                submissions.filter((item) => item.status === "검토 대기")
                  .length,
              )}
              unit="건"
              icon="mail"
              tone="orange"
            />
            <StatCard
              label="승인 완료"
              value={String(
                submissions.filter((item) => item.status === "승인 완료")
                  .length,
              )}
              unit="건"
              icon="shield"
              tone="blue"
            />
            <StatCard
              label="재제출 요청"
              value={String(
                submissions.filter((item) => item.status === "반려").length,
              )}
              unit="건"
              icon="heart"
              tone="purple"
            />
          </div>
          <Section title="임직원 제출 결과지">
            <Toolbar placeholder="임직원 이름 또는 부서 검색">
              <select aria-label="검토 상태">
                <option>전체 검토 상태</option>
                <option>검토 대기</option>
                <option>승인 완료</option>
                <option>반려</option>
              </select>
            </Toolbar>
            <DataTable
              headers={["제출자", "부서", "제출 파일", "제출일", "검토 상태"]}
              rows={submissions.map((item) => [
                item.name,
                item.department,
                item.file,
                item.date,
                item.status,
              ])}
              onRow={(row) =>
                setSelectedSubmission(
                  submissions.findIndex(
                    (item) => item.name === row[0] && item.file === row[2],
                  ),
                )
              }
            />
            <p className="modal-desc">
              목록을 선택하면 제출 파일을 확인하고 승인 또는 반려할 수 있습니다.
              현재는 화면 시연용 예시 데이터입니다.
            </p>
          </Section>
        </>
      )}
      {selectedFile && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setSelectedSubmission(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="제출 결과지 확인"
            onClick={(event) => event.stopPropagation()}
          >
            <ModalHead
              title="제출 결과지 확인"
              close={() => setSelectedSubmission(null)}
            />
            <div className="profile-summary">
              <div className="avatar large">{selectedFile.name[0]}</div>
              <div>
                <h3>{selectedFile.name}</h3>
                <p>
                  {selectedFile.department} · 제출일 {selectedFile.date}
                </p>
              </div>
              <Badge
                tone={
                  selectedFile.status === "승인 완료"
                    ? "green"
                    : selectedFile.status === "반려"
                      ? "red"
                      : "orange"
                }
              >
                {selectedFile.status}
              </Badge>
            </div>
            <section className="submission-preview">
              <div className="submission-preview-head">
                <div>
                  <b>{selectedFile.file}</b>
                  <span>제출된 PDF 결과지</span>
                </div>
                {selectedFile.fileUrl && (
                  <button
                    className="secondary"
                    onClick={() =>
                      window.open(
                        selectedFile.fileUrl,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    <Icon name="external-link" /> 새 창에서 보기
                  </button>
                )}
              </div>
              {selectedFile.fileUrl ? (
                <iframe
                  className="submission-pdf-frame"
                  src={selectedFile.fileUrl}
                  title={`${selectedFile.name} 제출 결과지 미리보기`}
                />
              ) : (
                <div className="submission-pdf-empty">
                  <Icon name="file-x" size={32} />
                  <b>미리보기 파일이 연결되어 있지 않습니다.</b>
                  <span>
                    실제 PDF가 등록되면 이 영역에서 바로 확인할 수 있습니다.
                  </span>
                </div>
              )}
            </section>
            {selectedFile.status === "검토 대기" ? (
              <>
                <div className="reject-reason-field">
                  <label htmlFor="submission-reject-reason">반려 사유</label>
                  <p>반려할 경우 임직원에게 전달할 내용을 입력해 주세요.</p>
                  <textarea
                    id="submission-reject-reason"
                    value={rejectReason}
                    onChange={(event) => setRejectReason(event.target.value)}
                    placeholder="예: 결과지 전체 페이지가 포함된 PDF로 다시 제출해 주세요."
                  />
                </div>
                <div className="modal-footer">
                  <button
                    className="secondary"
                    onClick={() => setSelectedSubmission(null)}
                  >
                    닫기
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      if (!rejectReason.trim()) {
                        window.alert("반려 사유를 입력해 주세요.");
                        return;
                      }
                      updateSubmission("반려");
                    }}
                  >
                    반려 및 재제출 요청
                  </button>
                  <button
                    className="primary"
                    onClick={() => updateSubmission("승인 완료")}
                  >
                    승인 및 검진 완료 알림
                  </button>
                </div>
              </>
            ) : (
              <div className="modal-footer">
                <button
                  className="secondary"
                  onClick={() => setSelectedSubmission(null)}
                >
                  닫기
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function HealthHistory({
  employeeReport,
  onSaveDraft,
  onSubmitReport,
  onDeleteDraft,
}: {
  employeeReport: EmployeeReport | null;
  onSaveDraft: (report: EmployeeReport) => void;
  onSubmitReport: () => void;
  onDeleteDraft: () => void;
}) {
  const [year, setYear] = useState("2025");
  const [showUpload, setShowUpload] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const canEdit =
    !employeeReport ||
    employeeReport.status === "작성 중" ||
    employeeReport.status === "반려";
  const statusTone =
    employeeReport?.status === "승인 완료"
      ? "green"
      : employeeReport?.status === "반려"
        ? "red"
        : employeeReport?.status === "검토 대기"
          ? "orange"
          : "gray";
  const saveDraft = () => {
    if (!selectedPdf) {
      window.alert("등록할 PDF 파일을 선택해 주세요.");
      return;
    }
    if (
      !selectedPdf.name.toLowerCase().endsWith(".pdf") ||
      (selectedPdf.type && selectedPdf.type !== "application/pdf")
    ) {
      window.alert("PDF 파일만 등록할 수 있습니다.");
      return;
    }
    if (selectedPdf.size > 20 * 1024 * 1024) {
      window.alert("파일 크기는 20MB 이하여야 합니다.");
      return;
    }
    const fileUrl = URL.createObjectURL(selectedPdf);
    onSaveDraft({ file: selectedPdf.name, fileUrl, status: "작성 중" });
    setSelectedPdf(null);
    setShowUpload(false);
  };
  return (
    <>
      <PageHeader title="건강검진 결과 및 이력" eyebrow="나의 건강">
        <button
          className="secondary"
          onClick={() => {
            setSelectedPdf(null);
            setShowUpload(true);
          }}
          disabled={!canEdit}
        >
          <Icon name={employeeReport ? "file-pen-line" : "upload"} />{" "}
          {employeeReport ? "결과지 변경" : "결과지 등록"}
        </button>
      </PageHeader>
      {employeeReport && (
        <div className="report-submission-panel">
          <div className="report-submission-file">
            <Icon name="file-pdf" size={25} />
            <div>
              <b>{employeeReport.file}</b>
              <span>등록한 건강검진 결과지</span>
            </div>
            <Badge tone={statusTone}>
              {employeeReport.status === "작성 중"
                ? "제출 전"
                : employeeReport.status}
            </Badge>
          </div>
          {employeeReport.status === "작성 중" ||
          employeeReport.status === "반려" ? (
            <div className="report-submission-actions">
              {employeeReport.status === "반려" &&
                employeeReport.rejectReason && (
                  <p className="report-reject-reason">
                    반려 사유: {employeeReport.rejectReason}
                  </p>
                )}
              <button
                className="secondary"
                onClick={() =>
                  window.open(
                    employeeReport.fileUrl,
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
              >
                <Icon name="eye" /> 파일 확인
              </button>
              <button className="secondary" onClick={onDeleteDraft}>
                <Icon name="trash" /> 파일 삭제
              </button>
              <button className="primary" onClick={onSubmitReport}>
                <Icon name="send" /> 제출하기
              </button>
            </div>
          ) : (
            <div className="report-submission-actions">
              <button
                className="secondary"
                onClick={() =>
                  window.open(
                    employeeReport.fileUrl,
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
              >
                <Icon name="eye" /> 파일 확인
              </button>
              <span className="report-status-help">
                {employeeReport.status === "승인 완료"
                  ? "건강검진 결과지가 승인되었습니다."
                  : "보건관리자가 결과지를 검토하고 있습니다."}
              </span>
            </div>
          )}
        </div>
      )}
      <div className="year-tabs">
        {["2025", "2024", "2023", "2022"].map((y) => (
          <button
            className={year === y ? "active" : ""}
            onClick={() => setYear(y)}
            key={y}
          >
            {y}년
          </button>
        ))}
      </div>
      <div className="health-report">
        <div className="report-head">
          <div>
            <Badge tone="green">검진 완료</Badge>
            <h2>{year}년 건강검진 결과</h2>
            <p>검진일 2025.05.14 · 서울한빛검진센터</p>
          </div>
          <div className="overall">
            <span>종합 소견</span>
            <strong>정상 B</strong>
            <small>생활습관 관리 필요</small>
          </div>
        </div>
        <Section title="주요 건강 수치 변화">
          <div className="metric-tabs">
            <button className="active">혈압</button>
            <button>공복혈당</button>
            <button>BMI</button>
            <button>콜레스테롤</button>
          </div>
          <div className="line-chart">
            <div className="chart-grid">
              <i />
              <i />
              <i />
              <i />
            </div>
            <svg viewBox="0 0 600 160" preserveAspectRatio="none">
              <path
                d="M0 120 C80 100 110 112 180 80 S280 90 360 54 S480 78 600 28"
                fill="none"
                stroke="var(--brand)"
                strokeWidth="4"
              />
              <path
                d="M0 140 C100 130 140 128 200 118 S320 120 400 96 S520 108 600 82"
                fill="none"
                stroke="var(--blue)"
                strokeWidth="3"
              />
            </svg>
            <div className="chart-labels">
              <span>2022</span>
              <span>2023</span>
              <span>2024</span>
              <span>2025</span>
            </div>
          </div>
        </Section>
        <Section title="항목별 상세 결과">
          <div className="metric-list">
            <div>
              <span>수축기 혈압</span>
              <strong>
                128 <small>mmHg</small>
              </strong>
              <Badge tone="orange">경계</Badge>
              <em>지난해 대비 +6</em>
            </div>
            <div>
              <span>공복혈당</span>
              <strong>
                96 <small>mg/dL</small>
              </strong>
              <Badge>정상</Badge>
              <em>지난해 대비 -2</em>
            </div>
            <div>
              <span>체질량지수</span>
              <strong>
                24.1 <small>kg/m²</small>
              </strong>
              <Badge tone="blue">정상B</Badge>
              <em>지난해 대비 +0.4</em>
            </div>
          </div>
        </Section>
      </div>
      {showUpload && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setShowUpload(false)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="검진 결과지 변경"
            onClick={(event) => event.stopPropagation()}
          >
            <ModalHead
              title={
                employeeReport ? "검진 결과지 변경" : "건강검진 결과지 등록"
              }
              close={() => setShowUpload(false)}
            />
            <p className="modal-desc">
              PDF 파일을 선택한 뒤 확인을 누르면 임시 등록됩니다. 보건관리자에게
              전달하려면 화면의 제출하기 버튼을 한 번 더 눌러 주세요.
            </p>
            <div className="upload-zone report-upload-zone">
              <Icon name="file-pdf" size={32} />
              <b>
                {selectedPdf?.name ||
                  employeeReport?.file ||
                  "등록할 PDF 파일을 선택해 주세요."}
              </b>
              <span>PDF 파일 · 최대 20MB</span>
              <input
                ref={fileInput}
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={(event) =>
                  setSelectedPdf(event.target.files?.[0] || null)
                }
              />
              <button
                className="secondary"
                onClick={() => fileInput.current?.click()}
              >
                파일 선택
              </button>
            </div>
            <div className="modal-footer">
              <button
                className="secondary"
                onClick={() => setShowUpload(false)}
              >
                취소
              </button>
              <button className="primary" onClick={saveDraft}>
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AIHealth() {
  const [messages, setMessages] = useState<{ q?: string; a?: string }[]>([
    {
      a: "안녕하세요, 김민준 님. 최근 건강검진 결과를 바탕으로 건강 정보를 안내해 드릴게요. 무엇이 궁금하신가요?",
    },
  ]);
  const [input, setInput] = useState("");
  const send = () => {
    if (!input.trim()) return;
    setMessages([
      ...messages,
      { q: input },
      {
        a: "검진 결과에서 혈압이 경계 범위로 확인되었어요. 규칙적인 걷기와 나트륨 섭취 조절이 도움이 될 수 있습니다. 다만 정확한 진단과 치료는 의료진과 상담해 주세요.",
      },
    ]);
    setInput("");
  };
  return (
    <>
      <PageHeader title="AI 건강관리" eyebrow="나의 건강">
        <Badge tone="purple">제안 기능 · 참고용 정보</Badge>
      </PageHeader>
      <div className="chat-layout">
        <div className="chat-main">
          <div className="chat-header">
            <div className="ai-orb">
              <Icon name="sparkles" />
            </div>
            <div>
              <b>HEALTH•CARE AI 건강 파트너</b>
              <span>나의 검진 결과를 기반으로 답변해요</span>
            </div>
          </div>
          <div className="chat-body">
            {messages.map((m, i) => (
              <div
                className={m.q ? "chat-message user" : "chat-message ai"}
                key={i}
              >
                {m.a && (
                  <div className="ai-orb small">
                    <Icon name="sparkles" size={14} />
                  </div>
                )}
                <div>
                  {m.q || m.a}
                  {m.a && i > 0 && (
                    <div className="chat-source">
                      <Icon name="clipboard" size={14} /> 대한고혈압학회
                      진료지침 2024
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="suggestions">
            <button
              onClick={() => setInput("혈압을 낮추려면 어떻게 해야 하나요?")}
            >
              혈압 관리 방법
            </button>
            <button
              onClick={() => setInput("작년과 비교해 달라진 점을 알려줘")}
            >
              작년 결과와 비교
            </button>
            <button onClick={() => setInput("추천 운동이 궁금해요")}>
              나에게 맞는 운동
            </button>
          </div>
          <div className="chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="건강검진 결과에 대해 궁금한 점을 물어보세요"
            />
            <button onClick={send}>
              <Icon name="send" />
            </button>
          </div>
        </div>
        <aside className="context-panel">
          <h3>내 건강 컨텍스트</h3>
          <div>
            <span>최근 검진</span>
            <b>2025.05.14</b>
          </div>
          <div>
            <span>주의 항목</span>
            <Badge tone="orange">혈압</Badge>
          </div>
          <div>
            <span>건강 점수</span>
            <b className="green-text">82점</b>
          </div>
          <hr />
          <h3>참고 자료</h3>
          <a>고혈압 예방 생활수칙</a>
          <a>나트륨 줄이기 실천 방법</a>
          <a>직장인을 위한 걷기 운동</a>
        </aside>
      </div>
    </>
  );
}

function Pagination() {
  return (
    <div className="pagination">
      <button>‹</button>
      <button className="active">1</button>
      <button>2</button>
      <button>3</button>
      <button>4</button>
      <button>5</button>
      <button>›</button>
    </div>
  );
}
export function ActionButton({
  type = "button",
  ...props
}: ComponentProps<"button">) {
  return <button type={type} {...props} />;
}

export function Field({
  label,
  placeholder,
  required,
  wide,
  ...inputProps
}: ComponentProps<"input"> & {
  label: string;
  placeholder: string;
  required?: boolean;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "wide" : ""}>
      <span>
        {label}
        {required && <em>*</em>}
      </span>
      <input {...inputProps} placeholder={placeholder} required={required} />
    </label>
  );
}

function Modal({
  type,
  data,
  close,
  toast,
}: {
  type: string;
  data?: string[];
  close: () => void;
  toast: (s: string) => void;
}) {
  if (!type) return null;
  const submit = (msg: string) => {
    close();
    toast(msg);
  };
  if (type === "upload" || type === "reportUpload")
    return (
      <div className="modal-backdrop">
        <div className="modal">
          <ModalHead
            title={
              type === "upload"
                ? "임직원 엑셀 일괄 등록"
                : "건강검진 결과지 등록"
            }
            close={close}
          />
          <div className="upload-zone">
            <Icon name="upload" size={30} />
            <b>파일을 이곳에 끌어다 놓거나 클릭해 선택하세요</b>
            <span>
              {type === "upload"
                ? "XLSX, XLS 파일 · 최대 10MB"
                : "PDF, JPG, PNG 파일 · 최대 20MB"}
            </span>
            <button className="secondary">파일 선택</button>
          </div>
          {type === "upload" && (
            <>
              <div className="template-line">
                <span>
                  <Icon name="download" /> 등록 양식을 먼저 확인해 주세요.
                </span>
                <button className="text-btn">엑셀 양식 다운로드</button>
              </div>
              <div className="upload-result">
                <b>업로드 후 확인할 수 있어요</b>
                <span>
                  성공 건수, 중복 데이터, 필수 항목 누락 등의 오류를 행별로
                  안내합니다.
                </span>
              </div>
            </>
          )}
          <div className="modal-footer">
            <button className="secondary" onClick={close}>
              취소
            </button>
            <button
              className="primary"
              onClick={() =>
                submit(
                  type === "upload"
                    ? "임직원 48명 중 46명이 등록되고, 오류 2건이 발견되었습니다."
                    : "건강검진 결과지가 등록되었습니다.",
                )
              }
            >
              등록하기
            </button>
          </div>
        </div>
      </div>
    );
  if (type.includes("Detail")) {
    const health = type === "healthDetail" || type === "followupDetail";
    return (
      <div className="modal-backdrop">
        <div className="modal drawer">
          <ModalHead
            title={health ? "건강정보 상세" : "상세 정보"}
            close={close}
          />
          {health ? (
            <>
              <div className="notice privacy">
                <Icon name="lock" />
                <span>업무상 허용된 범위 내에서만 조회할 수 있습니다.</span>
              </div>
              <div className="profile-summary">
                <div className="avatar large">{data?.[0]?.[0]}</div>
                <div>
                  <h3>{data?.[0]}</h3>
                  <p>
                    {data?.[1]} · 검진일 {data?.[2]}
                  </p>
                </div>
                <Badge tone="orange">{data?.[4]}</Badge>
              </div>
              <h4 className="sub-title">주요 검진 결과</h4>
              <div className="result-cards">
                <div>
                  <span>수축기 혈압</span>
                  <strong>
                    142 <small>mmHg</small>
                  </strong>
                  <Badge tone="red">높음</Badge>
                </div>
                <div>
                  <span>공복혈당</span>
                  <strong>
                    108 <small>mg/dL</small>
                  </strong>
                  <Badge tone="orange">경계</Badge>
                </div>
                <div>
                  <span>ALT</span>
                  <strong>
                    46 <small>IU/L</small>
                  </strong>
                  <Badge tone="orange">주의</Badge>
                </div>
              </div>
              <label className="editor-label">
                관리 메모
                <textarea defaultValue="3개월간 혈압 추적 관찰 후 필요 시 전문의 상담을 안내합니다." />
              </label>
            </>
          ) : (
            <>
              <div className="profile-summary">
                <div className="avatar large">{data?.[0]?.[0]}</div>
                <div>
                  <h3>{data?.[0]}</h3>
                  <p>
                    {data?.[1]} · {data?.[2]}
                  </p>
                </div>
                {data && <Badge>{data[data.length - 1]}</Badge>}
              </div>
              <div className="detail-grid">
                {data?.slice(0, -1).map((d, i) => (
                  <div key={i}>
                    <span>
                      {
                        [
                          "이름/기업명",
                          "코드/사번",
                          "소재지/부서",
                          "담당자/이메일",
                          "등록일/권한",
                        ][i]
                      }
                    </span>
                    <b>{d}</b>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="modal-footer">
            <button className="danger-text">삭제</button>
            <div />
            <button className="secondary" onClick={close}>
              닫기
            </button>
            <button
              className="primary"
              onClick={() => submit("정보가 수정되었습니다.")}
            >
              수정 저장
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <ModalHead
          title={type === "company" ? "기업 등록" : "임직원 추가"}
          close={close}
        />
        <div className="form-grid modal-form">
          {type === "company" ? (
            <>
              <Field label="기업명" placeholder="기업명" required />
              <Field
                label="사업자등록번호"
                placeholder="000-00-00000"
                required
              />
              <Field label="대표 연락처" placeholder="02-0000-0000" />
              <Field label="최초 담당자" placeholder="담당자 이름" required />
              <Field label="주소" placeholder="도로명 주소" wide />
            </>
          ) : (
            <>
              <Field label="이름" placeholder="이름" required />
              <Field label="사번" placeholder="사번" required />
              <Field label="부서" placeholder="부서명" required />
              <Field label="이메일" placeholder="name@company.com" required />
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="secondary" onClick={close}>
            취소
          </button>
          <button
            className="primary"
            onClick={() =>
              submit(
                type === "company"
                  ? "기업이 등록되고 고유 코드가 발급되었습니다."
                  : "임직원이 추가되었습니다.",
              )
            }
          >
            등록하기
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalHead({ title, close }: { title: string; close: () => void }) {
  return (
    <div className="modal-head">
      <div>
        <h2>{title}</h2>
        <p>필수 정보를 확인하고 입력해 주세요.</p>
      </div>
      <button onClick={close}>×</button>
    </div>
  );
}

function AppShell({
  role,
  setRole,
  page,
  setPage,
  onLogout,
  children,
}: {
  role: Role;
  setRole: (r: Role) => void;
  page: string;
  setPage: (p: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [foldedGroup, setFoldedGroup] = useState<string>();
  const companyPage = examMenuPage(
    page === "employee-edit" ? "employees" : page,
  );
  const visibleMenu = menus[role].filter(
    (m) =>
      m.label.includes(search) ||
      (role === "company" && m.sub?.some((label) => label.includes(search))),
  );
  return (
    <div className="app">
      <header className="topbar">
        <Logo />
        <div className="top-right">
          <button className="notification">
            <Icon name="bell" />
            <i />
          </button>
          <div className="header-user">
            <div className="avatar">김</div>
            <div>
              <b>
                {role === "employee"
                  ? "김민준"
                  : role === "manager"
                    ? "최하은"
                    : role === "company"
                      ? "이서연"
                      : "박운영"}
              </b>
              <span>{roleNames[role]}</span>
            </div>
            <Icon name="chevron" size={14} />
          </div>
          <button className="logout" onClick={onLogout}>
            <Icon name="logout" />
            <span>로그아웃</span>
          </button>
        </div>
      </header>
      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${role === "company" ? "company-sidebar" : ""}`}
      >
        <button
          className="collapse"
          aria-label={collapsed ? "사이드바 펼치기" : "사이드바 접기"}
          onClick={() => setCollapsed(!collapsed)}
        >
          ‹
        </button>
        <label className="side-search">
          <Icon name="search" />
          {!collapsed && (
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="메뉴 검색"
            />
          )}
        </label>
        {!collapsed && <p className="menu-label">MENU</p>}
        <nav>
          {visibleMenu.map((m) => {
            const links =
              role === "company" && m.id === "exam-overview"
                ? examLinks
                : undefined;
            const active =
              page === m.id ||
              (m.id === "permissions" && page === "permission-history") ||
              links?.some(([id]) => id === companyPage);
            const showLinks = Boolean(
              links && !collapsed && foldedGroup !== m.id && (active || search),
            );
            return (
              <Fragment key={m.id}>
                <ActionButton
                  className={active ? "active" : ""}
                  onClick={() => {
                    if (links && active && !collapsed) {
                      setFoldedGroup(showLinks ? m.id : undefined);
                    } else {
                      setFoldedGroup(undefined);
                      setPage(m.id);
                    }
                  }}
                  aria-label={m.label}
                  aria-expanded={links ? showLinks : undefined}
                  aria-current={!links && page === m.id ? "page" : undefined}
                >
                  <span>
                    <Icon name={m.icon} />
                  </span>
                  {!collapsed && (
                    <>
                      <b>{m.label}</b>
                      {m.sub && <Icon name="chevron" size={13} />}
                    </>
                  )}
                </ActionButton>
                {showLinks && links && (
                  <div
                    className="company-sidebar-links"
                    aria-label={`${m.label} 하위 메뉴`}
                  >
                    {links.map(([id, label]) => (
                      <ActionButton
                        key={id}
                        className={companyPage === id ? "active" : ""}
                        aria-current={companyPage === id ? "page" : undefined}
                        onClick={() => setPage(id)}
                      >
                        {label}
                      </ActionButton>
                    ))}
                  </div>
                )}
              </Fragment>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && (
            <div className="role-switch">
              <span>화면 역할 전환</span>
              <select
                aria-label="화면 역할 전환"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as Role);
                  setPage("dashboard");
                }}
              >
                {Object.entries(roleNames).map(([k, v]) => (
                  <option value={k} key={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button className="help">
            <Icon name="shield" />
            {!collapsed && (
              <span>
                <b>도움이 필요하신가요?</b>
                <small>고객센터 02-1588-0000</small>
              </span>
            )}
          </button>
        </div>
      </aside>
      <main className={collapsed ? "expanded" : ""}>{children}</main>
    </div>
  );
}

function readAuthView(): AuthView | "app" {
  const view = window.location.hash.slice(1);
  return view === "app" ||
    view === "signup" ||
    view === "activate" ||
    view === "reset"
    ? view
    : "login";
}

export default function App() {
  const [auth, setAuth] = useState(readAuthView);
  useEffect(() => {
    const sync = () => {
      setAuth(readAuthView());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const [role, setRole] = useState<Role>("operator");
  const [page, setPage] = useState("dashboard");
  const company = useCompanyWorkspace();
  const [records, setRecords] = useState(seedCompanies);
  const [submissions, setSubmissions] = useState<HealthSubmission[]>([
    {
      name: "박지훈",
      department: "서비스기획팀",
      file: "2025_검진결과.pdf",
      date: "2025.05.21",
      status: "검토 대기",
    },
    {
      name: "정수빈",
      department: "영업1팀",
      file: "건강검진결과.pdf",
      date: "2025.05.20",
      status: "승인 완료",
    },
    {
      name: "오지은",
      department: "브랜드팀",
      file: "검진결과지.pdf",
      date: "2025.05.19",
      status: "반려",
      rejectReason: "결과지 전체 페이지가 포함된 PDF로 다시 제출해 주세요.",
    },
  ]);
  const [employeeReport, setEmployeeReport] = useState<EmployeeReport | null>(
    null,
  );
  const [registrationReturn, setRegistrationReturn] = useState("dashboard");
  const [modal, setModal] = useState<{ type: string; data?: string[] }>({
    type: "",
  });
  const [toast, setToast] = useState("");
  const showToast = (s: string) => {
    setToast(s);
    window.setTimeout(() => setToast(""), 3200);
  };
  const openModal = (type: string, data?: string[]) => setModal({ type, data });
  const startRegistration = () => {
    setRegistrationReturn(page);
    setPage("register-company");
  };
  const registerCompany = (registration: Registration) => {
    const now = new Date();
    const code = `OC-${now.getFullYear()}-${String(183 + records.length - seedCompanies.length).padStart(4, "0")}`;
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, "0"))
      .join(".");
    setRecords((current) => [
      {
        row: [
          registration.companyName,
          code,
          "—",
          registration.contactName,
          date,
          "가입 대기",
        ],
        invite: "unsent",
        awaitingSignup: true,
        registration,
      },
      ...current,
    ]);
    return code;
  };
  const simulateInvite = (code: string) => {
    setRecords((current) =>
      current.map((record) =>
        record.row[1] === code ? { ...record, invite: "sent" } : record,
      ),
    );
    showToast(
      "초대 상태를 발송 완료로 변경했습니다. 실제 메일은 발송되지 않았습니다.",
    );
  };
  const submitEmployeeReport = () => {
    if (!employeeReport) return;
    const now = new Date();
    const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
    setSubmissions((current) => [
      {
        name: "김민준",
        department: "플랫폼개발팀",
        file: employeeReport.file,
        fileUrl: employeeReport.fileUrl,
        date,
        status: "검토 대기",
      },
      ...current.filter((item) => item.name !== "김민준"),
    ]);
    setEmployeeReport({
      ...employeeReport,
      status: "검토 대기",
      rejectReason: undefined,
    });
    showToast("결과지가 제출되었습니다. 보건관리자 검토를 기다려 주세요.");
  };
  const updateHealthSubmission = (
    index: number,
    status: string,
    reason?: string,
  ) => {
    const target = submissions[index];
    setSubmissions((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, status, rejectReason: reason } : item,
      ),
    );
    if (target?.name === "김민준") {
      setEmployeeReport((current) =>
        current
          ? {
              ...current,
              status: status === "승인 완료" ? "승인 완료" : "반려",
              rejectReason: reason,
            }
          : current,
      );
    }
    showToast(
      status === "승인 완료"
        ? "검진 결과지가 승인되었습니다."
        : "반려 사유와 재제출 요청이 전달되었습니다.",
    );
  };
  const renderContent = () => {
    if (
      role === "company" &&
      page !== "permissions" &&
      page !== "permission-history" &&
      page !== "company-code"
    ) {
      return (
        <CompanyWorkspace
          model={company}
          page={page}
          navigate={setPage}
          toast={showToast}
          openBulk={() => openModal("upload")}
        />
      );
    }
    if (page === "companies")
      return (
        <CompaniesPage
          openModal={openModal}
          toast={showToast}
          records={records}
          onRegister={startRegistration}
        />
      );
    if (page === "register-company")
      return (
        <CompanyRegister
          onCancel={() => setPage(registrationReturn)}
          onRegister={registerCompany}
        />
      );
    if (page === "employees")
      return <EmployeesPage openModal={openModal} toast={showToast} />;
    if (page === "permissions" || page === "permission-history")
      return (
        <PermissionsPage toast={showToast} page={page} navigate={setPage} />
      );
    if (page === "company-code") return <CompanyCodePage toast={showToast} />;
    if (page === "results") return <HealthResults openModal={openModal} />;
    if (page === "followup") return <FollowupPage openModal={openModal} />;
    if (page === "ai-review") return <AIReview toast={showToast} />;
    if (page === "notices")
      return (
        <NoticesPage
          submissions={submissions}
          onUpdateSubmission={updateHealthSubmission}
        />
      );
    if (page === "health-history")
      return (
        <HealthHistory
          employeeReport={employeeReport}
          onSaveDraft={setEmployeeReport}
          onSubmitReport={submitEmployeeReport}
          onDeleteDraft={() => setEmployeeReport(null)}
        />
      );
    if (page === "ai-health") return <AIHealth />;
    if (page === "my-notices")
      return (
        <NoticesPage
          employee
          submissions={submissions}
          onUpdateSubmission={updateHealthSubmission}
        />
      );
    return role === "operator" ? (
      <OperatorDashboard
        records={records}
        onInvite={simulateInvite}
        navigate={(target) =>
          target === "register-company" ? startRegistration() : setPage(target)
        }
      />
    ) : (
      <Dashboard
        role={role === "manager" ? "manager" : "employee"}
        navigate={setPage}
      />
    );
  };
  if (auth !== "app")
    return (
      <Auth
        view={auth}
        Icon={Icon}
        onPreview={() => {
          setRole("operator");
          setPage("dashboard");
          window.location.hash = "app";
        }}
        onLogin={() => {
          setRole("employee");
          setPage("dashboard");
          window.location.hash = "app";
        }}
      />
    );
  return (
    <>
      <AppShell
        role={role}
        setRole={setRole}
        page={page}
        setPage={setPage}
        onLogout={() => {
          window.location.hash = "login";
        }}
      >
        {renderContent()}
      </AppShell>
      <Modal
        type={modal.type}
        data={modal.data}
        close={() => setModal({ type: "" })}
        toast={showToast}
      />
      {toast && (
        <div className="toast" role="status">
          <span>✓</span>
          {toast}
        </div>
      )}
    </>
  );
}
