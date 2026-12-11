import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActionButton as Button,
  Badge,
  Field,
  Icon,
  PageHeader,
  Section,
  StatCard,
} from "./App";
import {
  actor,
  daysLeft,
  departments,
  latest,
  localDate,
  memberships,
  positions,
  summarize,
  timeLabel,
  type Delivery,
  type Person,
  type PersonInput,
  type Workspace,
} from "./companyModel";
import { createWorkbook } from "./companySpreadsheet";

export const employeeLinks = [["employees", "임직원 목록"]] as const;
export const examLinks = [
  ["exam-overview", "검진 현황"],
  ["exam-notify", "알림 발송 및 이력"],
] as const;
type Navigate = (page: string) => void;
type Toast = (message: string) => void;
const examStatus = (p: Person) => (p.completed ? "완료" : "미완료");
const examBadge = (p: Person) => (
  <Badge tone={p.completed ? "green" : "orange"}>{examStatus(p)}</Badge>
);
const deliveryBadge = (d?: Delivery) => (
  <Badge tone={!d ? "gray" : d.result === "발송 성공" ? "green" : "red"}>
    {d?.result ?? "발송 전"}
  </Badge>
);
const readBadge = (d: Delivery) => (
  <Badge tone={d.checked ? "purple" : "gray"}>
    {d.checked
      ? "확인 완료"
      : d.result === "발송 실패"
        ? "확인 불가"
        : "미확인"}
  </Badge>
);
const dDay = (p: Person) => {
  const days = daysLeft(p.due);
  return (
    <Badge tone={days <= 3 ? "red" : days <= 7 ? "orange" : "purple"}>
      {days === 0 ? "D-Day" : days > 0 ? `D-${days}` : `D+${-days}`}
    </Badge>
  );
};
function Table({
  headers,
  rows,
  label,
}: {
  headers: ReactNode[];
  rows: ReactNode[][];
  label: string;
}) {
  return (
    <div
      className="table-wrap company-table"
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table>
        <thead>
          <tr>
            {headers.map((header, i) => (
              <th key={i} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td className="pr-[22px]" key={j}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length}>표시할 항목이 없습니다.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
function ExcelButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button className="secondary" onClick={onClick}>
      <Icon name="download" />
      {children}
    </Button>
  );
}
function workbook(name: string, sheets: [string, (string | number)[][]][]) {
  const url = URL.createObjectURL(createWorkbook(sheets));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${localDate()}.xlsx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const examHeaders = [
  "이름",
  "사원번호",
  "부서",
  "직급",
  "사내메일",
  "검진 상태",
  "검진 완료일",
];
const examRows = (people: Person[]) =>
  people.map((p) => [
    p.name,
    p.number,
    p.department,
    p.position,
    p.email,
    examStatus(p),
    p.completed || "—",
  ]);
const departmentRows = (people: Person[]) =>
  departments.map((department) => {
    const s = summarize(people.filter((p) => p.department === department));
    return [department, s.total, s.done, s.pending, `${s.rate}%`];
  });
const departmentHeaders = [
  "부서",
  "검진 대상",
  "검진 완료",
  "미검진",
  "완료율",
];
function Stats({
  people,
  dashboard = false,
}: {
  people: Person[];
  dashboard?: boolean;
}) {
  const s = summarize(people);
  return (
    <div className={`stats ${dashboard ? "operator-stats" : ""}`}>
      <StatCard
        label={dashboard ? "전체 임직원" : "전체 검진 대상자"}
        value={String(s.total)}
        unit="명"
        icon="users"
      />
      <StatCard
        label={dashboard ? "검진 완료" : "검진 완료자"}
        value={String(s.done)}
        unit="명"
        icon="shield"
        tone="blue"
      />
      <StatCard
        label={dashboard ? "미검진" : "미검진자"}
        value={String(s.pending)}
        unit="명"
        icon="clipboard"
        tone="orange"
      />
      {!dashboard && (
        <StatCard
          label="전체 검진 완료율"
          value={s.rate}
          unit="%"
          icon="chart"
          tone="purple"
        />
      )}
    </div>
  );
}
function More({
  children = "전체보기",
  onClick,
}: {
  children?: ReactNode;
  onClick: () => void;
}) {
  return (
    <Button className="text-btn" onClick={onClick}>
      {children}
      <Icon name="chevron" size={14} />
    </Button>
  );
}
function Completion({ people }: { people: Person[] }) {
  const s = summarize(people);
  return (
    <Section title="검진 완료율">
      <div className="progress-row">
        <div>
          <strong>{s.rate}%</strong>
          <span>전체 검진 완료율</span>
        </div>
        <div
          className="ring"
          style={{
            background: `conic-gradient(var(--green) 0 ${s.rate}%, var(--line) ${s.rate}% 100%)`,
            boxShadow: "rgba(0, 0, 0, 0) 0px 0px 0px 0px",
          }}
          aria-hidden="true"
        >
          <span>{s.rate}%</span>
        </div>
      </div>
      <div className="progress-legend">
        <span>
          <i className="dot green" />
          검진 완료 {s.done}명
        </span>
        <span>
          <i className="dot gray" />
          검진 미완료 {s.pending}명
        </span>
      </div>
    </Section>
  );
}
function RecentDelivery({
  model,
  navigate,
}: {
  model: Workspace;
  navigate: Navigate;
}) {
  return (
    <Section
      title="최근 알림 발송 현황"
      action={<More onClick={() => navigate("exam-delivery")} />}
    >
      <Table
        label="최근 알림 발송 현황"
        headers={[
          "대상자",
          "알림 제목",
          "발송일",
          "발송 결과",
          "임직원 확인 여부",
        ]}
        rows={model.deliveries
          .slice(0, 4)
          .map((d) => [
            d.name,
            d.title,
            timeLabel(d.date),
            deliveryBadge(d),
            readBadge(d),
          ])}
      />
    </Section>
  );
}
function Dashboard({
  model,
  navigate,
}: {
  model: Workspace;
  navigate: Navigate;
}) {
  return (
    <>
      <PageHeader title="기업 관리 대시보드" eyebrow="한빛테크놀로지">
        <Button className="primary" onClick={() => navigate("employee-edit")}>
          <Icon name="plus" /> 임직원 추가
        </Button>
      </PageHeader>
      <Stats people={model.active} dashboard />
      <div className="grid split">
        <Completion people={model.active} />
        <Section
          title="검진 마감 임박"
          action={<More onClick={() => navigate("exam-notify")} />}
        >
          <Table
            label="검진 마감 임박"
            headers={["이름", "부서", "검진 마감일", "남은 기간", "검진 상태"]}
            rows={model.pending
              .filter((p) => daysLeft(p.due) <= 14)
              .sort((a, b) => a.due.localeCompare(b.due))
              .slice(0, 3)
              .map((p) => [p.name, p.department, p.due, dDay(p), examBadge(p)])}
          />
        </Section>
      </div>
      <Section
        title="최근 등록 임직원"
        action={<More onClick={() => navigate("employees")} />}
      >
        <Table
          label="최근 등록 임직원"
          headers={[
            "이름",
            "사원번호",
            "부서",
            "직급",
            "사내메일",
            "등록일",
            "계정 상태",
          ]}
          rows={[...model.people]
            .sort((a, b) => b.registered.localeCompare(a.registered))
            .slice(0, 4)
            .map((p) => [
              p.name,
              p.number,
              p.department,
              p.position,
              p.email,
              p.registered,
              accountBadge(p),
            ])}
        />
      </Section>
      <RecentDelivery model={model} navigate={navigate} />
    </>
  );
}
const accountBadge = (p: Person) => (
  <Badge tone={p.account === "활성" ? "green" : "gray"}>{p.account}</Badge>
);
function SelectFilter({
  label,
  options,
  onChange,
  value,
  required,
}: {
  label: string;
  options: string[];
  onChange: (value: string) => void;
  value?: string;
  required?: boolean;
}) {
  return (
    <select
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      value={value}
      required={required}
    >
      {!required && <option value="">{label} 전체</option>}
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}
function Filters({
  people,
  exam,
  children,
}: {
  people: Person[];
  exam?: boolean;
  children: (rows: Person[]) => ReactNode;
}) {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const set = (key: string, value: string) =>
    setFilters((f) => ({ ...f, [key]: value }));
  const q = (key: keyof Person, p: Person) =>
    p[key].toLowerCase().includes((filters[key] ?? "").trim().toLowerCase());
  const exact = (key: string, value: string) =>
    !filters[key] || filters[key] === value;
  return (
    <>
      <div className="toolbar company-tools">
        {(
          [
            ["name", "이름"],
            ["number", "사원번호"],
            ["email", "사내메일"],
          ] as const
        ).map(([key, label]) => (
          <label className="search-box" key={key}>
            <Icon name="search" size={14} />
            <input
              aria-label={`${label} 검색`}
              placeholder={`${label} 검색`}
              onChange={(e) => set(key, e.target.value)}
            />
          </label>
        ))}
        <SelectFilter
          label="부서"
          options={departments}
          onChange={(v) => set("department", v)}
        />
        <SelectFilter
          label="직급"
          options={positions}
          onChange={(v) => set("position", v)}
        />
        {exam ? (
          <>
            <SelectFilter
              label="입사년도"
              options={[...new Set(people.map((p) => p.joined.slice(0, 4)))]
                .sort()
                .reverse()}
              onChange={(v) => set("year", v)}
            />
            <SelectFilter
              label="검진 상태"
              options={["완료", "미완료"]}
              onChange={(v) => set("exam", v)}
            />
          </>
        ) : (
          <>
            <SelectFilter
              label="계정 상태"
              options={["활성", "휴면", "미인증", "비활성"]}
              onChange={(v) => set("account", v)}
            />
            <SelectFilter
              label="현재 상태"
              options={[...memberships]}
              onChange={(v) => set("membership", v)}
            />
          </>
        )}
      </div>
      {children(
        people.filter(
          (p) =>
            q("name", p) &&
            q("number", p) &&
            q("email", p) &&
            exact("department", p.department) &&
            exact("position", p.position) &&
            exact("year", p.joined.slice(0, 4)) &&
            exact("exam", examStatus(p)) &&
            exact("account", p.account) &&
            exact("membership", p.membership),
        ),
      )}
    </>
  );
}
function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal company-dialog"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="modal-head">
        <strong>{title}</strong>
        <Button aria-label="닫기" onClick={onClose}>
          ×
        </Button>
      </div>
      {children}
    </dialog>
  );
}
const personFields: {
  key: keyof PersonInput;
  label: string;
  type?: string;
  options?: string[];
}[] = [
  { key: "name", label: "이름" },
  { key: "number", label: "사원번호" },
  { key: "birth", label: "생년월일", type: "date" },
  { key: "gender", label: "성별", options: ["여성", "남성", "기타"] },
  { key: "email", label: "사내메일", type: "email" },
  { key: "department", label: "소속부서", options: departments },
  { key: "position", label: "직급", options: positions },
  { key: "joined", label: "입사년월일", type: "date" },
];
function PersonForm({
  model,
  person,
  close,
  toast,
}: {
  model: Workspace;
  person?: Person;
  close: () => void;
  toast: Toast;
}) {
  const [error, setError] = useState("");
  const [membership, setMembership] = useState(person?.membership ?? "재직");
  return (
    <Dialog title={person ? "임직원 정보 수정" : "임직원 추가"} onClose={close}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const input = Object.fromEntries(
            personFields.map(({ key }) => [
              key,
              String(data.get(key) ?? "").trim(),
            ]),
          ) as PersonInput;
          const error = model.savePerson(
            input,
            person?.id,
            person ? membership : undefined,
          );
          if (error) setError(error);
          else {
            close();
            toast(
              person ? "임직원 정보를 수정했습니다." : "임직원을 등록했습니다.",
            );
          }
        }}
      >
        <div className="form-grid company-fields">
          {personFields.map(({ key, label, type, options }) => (
            <label key={key}>
              <span>
                {label}
                <em>*</em>
              </span>
              {options ? (
                <select name={key} required defaultValue={person?.[key] ?? ""}>
                  <option value="">선택해 주세요</option>
                  {options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={key}
                  type={type ?? "text"}
                  required
                  pattern={type ? undefined : ".*\\S.*"}
                  max={type === "date" ? localDate() : undefined}
                  defaultValue={person?.[key]}
                />
              )}
            </label>
          ))}
          {person && (
            <label>
              <span>
                현재 상태<em>*</em>
              </span>
              <SelectFilter
                label="현재 상태"
                options={[...memberships]}
                value={membership}
                onChange={(value) =>
                  setMembership(value as Person["membership"])
                }
                required
              />
            </label>
          )}
        </div>
        {error && (
          <p className="mt-3 text-sm" role="alert">
            {error}
          </p>
        )}
        <div className="form-footer">
          <Button className="secondary" onClick={close}>
            취소
          </Button>
          <Button className="primary" type="submit">
            {person ? "수정 저장" : "등록하기"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
function EmployeePage({
  page,
  model,
  toast,
  openBulk,
}: {
  page: string;
  model: Workspace;
  toast: Toast;
  openBulk: () => void;
}) {
  const [editing, setEditing] = useState<string | null>(
    page === "employee-edit" ? "new" : null,
  );
  return (
    <>
      <PageHeader title="임직원 목록" eyebrow="임직원 관리">
        <Button className="secondary" onClick={openBulk}>
          <Icon name="upload" /> 엑셀 일괄 등록
        </Button>
        <Button className="primary" onClick={() => setEditing("new")}>
          <Icon name="plus" /> 임직원 추가
        </Button>
      </PageHeader>
      <Section title="전체 임직원">
        <Filters people={model.people}>
          {(rows) => (
            <Table
              label="임직원 목록"
              headers={[
                ...personFields.map((field) => field.label),
                "계정 상태",
                "현재 상태",
                "관리",
              ]}
              rows={rows.map((p) => [
                ...personFields.map(({ key }) => p[key]),
                accountBadge(p),
                <Badge tone={p.membership === "재직" ? "green" : "gray"}>
                  {p.membership}
                </Badge>,
                <Button
                  className="secondary"
                  aria-label={`${p.name} 정보 수정`}
                  onClick={() => setEditing(p.id)}
                >
                  수정
                </Button>,
              ])}
            />
          )}
        </Filters>
      </Section>
      {editing && (
        <PersonForm
          model={model}
          person={model.people.find((p) => p.id === editing)}
          close={() => setEditing(null)}
          toast={toast}
        />
      )}
    </>
  );
}
function Overview({ model, toast }: { model: Workspace; toast: Toast }) {
  const [sort, setSort] = useState("");
  const [dialog, setDialog] = useState<"excel" | "report">();
  const download = (pendingOnly: boolean) => {
    const name = pendingOnly ? "미검진자" : "전체 검진 현황";
    workbook(name, [
      [
        name,
        [examHeaders, ...examRows(pendingOnly ? model.pending : model.active)],
      ],
    ]);
    setDialog(undefined);
  };
  return (
    <>
      <PageHeader title="검진 현황" eyebrow="검진 관리">
        <div className="inline-grid grid-cols-2 gap-2">
          <ExcelButton onClick={() => setDialog("excel")}>
            엑셀 다운로드
          </ExcelButton>
          <Button className="secondary" onClick={() => setDialog("report")}>
            <Icon name="chart" />
            검진 보고서
          </Button>
        </div>
      </PageHeader>
      <Stats people={model.active} />
      <Section
        title="임직원 검진 현황"
        action={
          <select
            className="company-select"
            aria-label="검진 상태 정렬"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">기본 정렬</option>
            <option value="done">완료 먼저</option>
            <option value="pending">미완료 먼저</option>
          </select>
        }
      >
        <Filters people={model.active} exam>
          {(rows) => (
            <Table
              label="임직원 검진 현황"
              headers={[...examHeaders, "관리 메뉴"]}
              rows={(sort
                ? [...rows].sort(
                    (a, b) =>
                      (Number(Boolean(b.completed)) -
                        Number(Boolean(a.completed))) *
                      (sort === "done" ? 1 : -1),
                  )
                : rows
              ).map((p) => [
                p.name,
                p.number,
                p.department,
                p.position,
                p.email,
                examBadge(p),
                p.completed || "—",
                <Button
                  className="secondary"
                  aria-label={`${p.name} ${p.completed ? "미완료" : "완료"}로 변경`}
                  onClick={() => {
                    model.changeExam(p);
                    toast("검진 상태를 변경하고 이력을 기록했습니다.");
                  }}
                >
                  {p.completed ? "미완료로 변경" : "완료로 변경"}
                </Button>,
              ])}
            />
          )}
        </Filters>
      </Section>
      <Section title="부서별 검진 완료율">
        <Table
          label="부서별 검진 완료율"
          headers={departmentHeaders}
          rows={departmentRows(model.active)}
        />
      </Section>
      {dialog === "excel" && (
        <Dialog title="엑셀 다운로드" onClose={() => setDialog(undefined)}>
          <p className="company-note">
            다운로드할 검진 대상 범위를 선택해 주세요.
          </p>
          <div className="form-footer flex-wrap">
            <ExcelButton onClick={() => download(true)}>
              미검진자 목록
            </ExcelButton>
            <ExcelButton onClick={() => download(false)}>
              전체 검진 현황
            </ExcelButton>
          </div>
        </Dialog>
      )}
      {dialog === "report" && (
        <Report model={model} onClose={() => setDialog(undefined)} />
      )}
    </>
  );
}
function AutoSettings({ model, toast }: { model: Workspace; toast: Toast }) {
  return (
    <Section title="자동 알림 설정">
      <p className="company-note">
        설정은 현재 세션에만 저장됩니다. 시연 실행 시 오늘이 D-14·D-7·D-3 중
        저장된 일정에 해당하는 미검진자만 확인하며, 이미 처리한 자동 일정은
        건너뜁니다.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const days = data.getAll("days").map(Number);
          if (data.has("enabled") && !days.length) {
            toast("자동 발송 일정을 하나 이상 선택해 주세요.");
            return;
          }
          model.saveSettings({
            due: String(data.get("due")),
            enabled: data.has("enabled"),
            time: String(data.get("time")),
            channel: String(data.get("channel")),
            days,
          });
          toast("자동 알림 설정을 저장했습니다.");
        }}
      >
        <div className="form-grid company-fields">
          <label>
            <span>검진 마감일</span>
            <input
              name="due"
              type="date"
              defaultValue={model.settings.due}
              required
            />
          </label>
          <label>
            <span>발송 시간</span>
            <input
              name="time"
              type="time"
              defaultValue={model.settings.time}
              required
            />
          </label>
          <label>
            <span>발송 채널</span>
            <select name="channel" defaultValue={model.settings.channel}>
              <option>사내메일</option>
              <option>앱 알림</option>
            </select>
          </label>
        </div>
        <label className="company-check">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={model.settings.enabled}
          />
          자동 알림 사용
        </label>
        <fieldset>
          <legend className="company-note">자동 발송 일정</legend>
          <div className="flex flex-wrap gap-3">
            {[14, 7, 3].map((n) => (
              <label className="company-check" key={n}>
                <input
                  name="days"
                  type="checkbox"
                  value={n}
                  defaultChecked={model.settings.days.includes(n)}
                />
                D-{n} · 마감 {n}일 전
              </label>
            ))}
          </div>
        </fieldset>
        <div className="form-footer flex-wrap">
          <Button
            className="secondary"
            onClick={() =>
              toast(
                model.settings.enabled
                  ? model.send(
                      model.pending.map((p) => p.id),
                      "auto",
                    )
                  : "자동 알림을 사용하도록 설정을 저장해 주세요.",
              )
            }
          >
            저장된 일정 시연
          </Button>
          <Button className="primary" type="submit">
            설정 저장
          </Button>
        </div>
      </form>
    </Section>
  );
}
function Notify({ model, toast }: { model: Workspace; toast: Toast }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<"selected" | "all" | "retry">();
  const rows = [...model.pending].sort((a, b) => a.due.localeCompare(b.due));
  const ids = rows.map((p) => p.id);
  const failures = rows.filter(
    (p) => latest(model.deliveries, p.id)?.result === "발송 실패",
  );
  const success = rows.filter(
    (p) => latest(model.deliveries, p.id)?.result === "발송 성공",
  ).length;
  const activeSelected = selected.filter((id) => ids.includes(id));
  const chosen =
    confirm === "all"
      ? ids
      : confirm === "retry"
        ? failures.map((p) => p.id)
        : activeSelected;
  return (
    <>
      <div className="stats">
        {[
          ["미검진자 전체 인원", rows.length, "users", "purple"],
          ["알림 발송 완료", success, "send", "blue"],
          ["알림 발송 실패", failures.length, "mail", "red"],
          [
            "발송 전",
            rows.length - failures.length - success,
            "bell",
            "orange",
          ],
        ].map(([label, count, icon, tone]) => (
          <StatCard
            key={label}
            label={String(label)}
            value={String(count)}
            icon={String(icon)}
            unit="명"
            tone={tone as "purple" | "blue" | "red" | "orange"}
          />
        ))}
      </div>
      <Section title="미검진자 목록">
        <p className="company-note">
          실제 알림은 발송되지 않습니다. 발송 결과와 임직원 확인 여부는 별도로
          기록됩니다.
        </p>
        <div className="toolbar company-tools">
          <Button
            className="secondary"
            disabled={!activeSelected.length}
            onClick={() => setConfirm("selected")}
          >
            선택 알림 발송 ({activeSelected.length})
          </Button>
          <Button
            className="primary"
            disabled={!ids.length}
            onClick={() => setConfirm("all")}
          >
            전체 알림 발송
          </Button>
          <Button
            className="secondary"
            disabled={!failures.length}
            onClick={() => setConfirm("retry")}
          >
            실패 알림 재발송 ({failures.length})
          </Button>
        </div>
        <Table
          label="미검진자 목록"
          headers={[
            <label className="company-check">
              <input
                type="checkbox"
                aria-label="미검진자 전체 선택"
                checked={
                  Boolean(ids.length) && activeSelected.length === ids.length
                }
                disabled={!ids.length}
                onChange={(e) => setSelected(e.target.checked ? ids : [])}
              />
            </label>,
            "이름",
            "사원번호",
            "부서",
            "사내메일",
            "검진 마감일",
            "남은 기간",
            "검진 상태",
            "최근 알림 발송일",
            "발송 상태",
            "안내 확인",
            "실패 사유",
            "관리",
          ]}
          rows={rows.map((p) => {
            const d = latest(model.deliveries, p.id);
            const failed = d?.result === "발송 실패";
            return [
              <label className="company-check">
                <input
                  type="checkbox"
                  aria-label={`${p.name} 선택`}
                  checked={selected.includes(p.id)}
                  onChange={(e) =>
                    setSelected(
                      e.target.checked
                        ? [...selected, p.id]
                        : selected.filter((id) => id !== p.id),
                    )
                  }
                />
              </label>,
              p.name,
              p.number,
              p.department,
              p.email,
              p.due,
              dDay(p),
              examBadge(p),
              timeLabel(d?.date ?? ""),
              deliveryBadge(d),
              d ? readBadge(d) : "—",
              d?.reason || "—",
              <Button
                className={failed ? "secondary" : "primary"}
                aria-label={`${p.name} ${failed ? "재발송" : "알림 발송"}`}
                onClick={() =>
                  toast(model.send([p.id], failed ? "retry" : "manual"))
                }
              >
                {failed ? "재발송" : "알림 발송"}
              </Button>,
            ];
          })}
        />
      </Section>
      {confirm && (
        <Dialog
          title={confirm === "retry" ? "실패 알림 재발송" : "검진 알림 발송"}
          onClose={() => setConfirm(undefined)}
        >
          <p className="company-note">
            선택한 {chosen.length}명의 발송을 시연합니다. 실제 알림은 전송되지
            않습니다.
          </p>
          <div className="form-footer">
            <Button className="secondary" onClick={() => setConfirm(undefined)}>
              취소
            </Button>
            <Button
              className="primary"
              onClick={() => {
                toast(
                  model.send(chosen, confirm === "retry" ? "retry" : "manual"),
                );
                setSelected([]);
                setConfirm(undefined);
              }}
            >
              발송 시연
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
function DeliveryHistory({ model, toast }: { model: Workspace; toast: Toast }) {
  return (
    <Section title="발송 이력">
      <Table
        label="발송 이력"
        headers={[
          "대상자 이름",
          "사원번호",
          "알림 제목",
          "발송 날짜 및 시간",
          "발송 담당자",
          "발송 결과",
          "실패 사유",
          "재발송 횟수",
          "임직원 확인",
          "시연",
        ]}
        rows={model.deliveries.map((d) => [
          d.name,
          d.number,
          d.title,
          timeLabel(d.date),
          d.sender,
          deliveryBadge(d),
          d.reason || "—",
          d.retries,
          readBadge(d),
          d.result === "발송 성공" && !d.checked ? (
            <Button
              className="secondary"
              onClick={() => {
                model.markRead(d.id);
                toast("임직원의 안내 확인을 시연했습니다.");
              }}
            >
              확인 시연
            </Button>
          ) : (
            "—"
          ),
        ])}
      />
    </Section>
  );
}
function Notifications({
  model,
  toast,
  page,
  navigate,
}: {
  model: Workspace;
  toast: Toast;
  page: string;
  navigate: Navigate;
}) {
  const tabs = [
    ["exam-notify", "알림 발송"],
    ["exam-delivery", "발송 이력"],
    ["exam-auto", "자동 알림 설정"],
  ] as const;
  return (
    <>
      <PageHeader title="알림 발송 및 이력" eyebrow="검진 관리">
        <Badge tone="purple">시연 모드</Badge>
      </PageHeader>
      <div
        className="tabs flex-wrap"
        role="group"
        aria-label="알림 발송 및 이력 보기"
      >
        {tabs.map(([id, label]) => (
          <Button
            key={id}
            className={page === id ? "active" : ""}
            aria-pressed={page === id}
            onClick={() => navigate(id)}
          >
            {label}
          </Button>
        ))}
      </div>
      {page === "exam-delivery" ? (
        <DeliveryHistory model={model} toast={toast} />
      ) : page === "exam-auto" ? (
        <AutoSettings model={model} toast={toast} />
      ) : (
        <Notify model={model} toast={toast} />
      )}
    </>
  );
}

function Report({ model, onClose }: { model: Workspace; onClose: () => void }) {
  const dept = departmentRows(model.active);
  const counts = new Map<string, number>();
  for (const entry of model.exams)
    if (entry.kind === "검진 완료") {
      const month = entry.date.slice(0, 7);
      counts.set(month, (counts.get(month) ?? 0) + 1);
    }
  const period = [...counts].sort((a, b) => b[0].localeCompare(a[0]));
  const delivery = [
    [
      "발송 성공",
      model.deliveries.filter((d) => d.result === "발송 성공").length,
    ],
    [
      "발송 실패",
      model.deliveries.filter((d) => d.result === "발송 실패").length,
    ],
    ["확인 완료", model.deliveries.filter((d) => d.checked).length],
  ];
  const summary = summarize(model.active);
  return (
    <Dialog title="검진 보고서 미리보기" onClose={onClose}>
      <p className="company-note">
        {localDate()} 기준 · 전체 검진 대상자 {summary.total}명 · 검진 완료{" "}
        {summary.done}명 · 미검진 {summary.pending}명 · 전체 검진 완료율{" "}
        {summary.rate}%
      </p>
      <Section title="부서별 검진 완료율">
        <Table
          label="부서별 검진 완료율"
          headers={departmentHeaders}
          rows={dept}
        />
      </Section>
      <Section title="검진 기간별 완료 현황">
        <Table
          label="검진 기간별 완료 현황"
          headers={["검진 완료 월", "누적 완료 기록"]}
          rows={period}
        />
      </Section>
      <Section title="알림 발송 현황">
        <Table
          label="알림 발송 현황"
          headers={["결과", "건수"]}
          rows={delivery}
        />
      </Section>
      <div className="form-footer flex-wrap">
        <ExcelButton
          onClick={() =>
            workbook("검진 보고서", [
              [
                "요약",
                [
                  ["전체 대상", "검진 완료", "미검진", "완료율"],
                  [
                    summary.total,
                    summary.done,
                    summary.pending,
                    `${summary.rate}%`,
                  ],
                ],
              ],
              ["검진 현황", [examHeaders, ...examRows(model.active)]],
              ["부서별 완료율", [departmentHeaders, ...dept]],
              [
                "기간별 완료 기록",
                [["검진 완료 월", "누적 완료 기록"], ...period],
              ],
              ["알림 현황", [["결과", "건수"], ...delivery]],
            ])
          }
        >
          검진 현황 엑셀 다운로드
        </ExcelButton>
        <Button className="primary" onClick={onClose}>
          닫기
        </Button>
      </div>
    </Dialog>
  );
}
export const examMenuPage = (page: string) =>
  page === "exam-delivery" || page === "exam-auto" ? "exam-notify" : page;
export function CompanyWorkspace({
  model,
  page,
  navigate,
  toast,
  openBulk,
}: {
  model: Workspace;
  page: string;
  navigate: Navigate;
  toast: Toast;
  openBulk: () => void;
}) {
  const links = page.startsWith("exam-") ? examLinks : null;
  return (
    <div className="company-workspace">
      {links && (
        <nav
          className="tabs company-page-links flex-wrap"
          aria-label="기업 담당자 하위 메뉴"
        >
          {links.map(([id, label]) => (
            <Button
              key={id}
              className={examMenuPage(page) === id ? "active" : ""}
              aria-current={examMenuPage(page) === id ? "page" : undefined}
              onClick={() => navigate(id)}
            >
              {label}
            </Button>
          ))}
        </nav>
      )}
      {page === "dashboard" ? (
        <Dashboard model={model} navigate={navigate} />
      ) : page === "exam-overview" ? (
        <Overview model={model} toast={toast} />
      ) : examMenuPage(page) === "exam-notify" ? (
        <Notifications
          model={model}
          toast={toast}
          page={page}
          navigate={navigate}
        />
      ) : (
        <EmployeePage
          key={page}
          page={page}
          model={model}
          toast={toast}
          openBulk={openBulk}
        />
      )}
    </div>
  );
}
