import { useState } from "react";

export const departments = ["플랫폼개발팀", "인사운영팀", "서비스기획팀", "안전보건팀", "재무관리팀"];
export const positions = ["사원", "대리", "과장", "차장", "부장", "팀장"];
export const memberships = ["재직", "퇴사", "소속 해제"] as const;
export type PersonInput = {
  name: string; number: string; birth: string; gender: string; email: string;
  department: string; position: string; joined: string;
};
export type Person = PersonInput & {
  id: string; registered: string; due: string; completed: string;
  membership: typeof memberships[number]; account: string;
};
type Entry = { date: string; kind: string; target: string; detail: string; actor?: string; initial?: boolean };
export type Delivery = {
  id: string; personId: string; name: string; number: string; title: string; date: string;
  sender: string; result: "발송 성공" | "발송 실패"; reason: string; checked: boolean; retries: number;
  schedule?: string;
};
export type Settings = { due: string; enabled: boolean; time: string; channel: string; days: number[] };
export const actor = "이서연";
export const title = "건강검진 마감 안내";
export function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}
export function daysLeft(date: string) {
  return Math.round((Date.parse(date) - Date.parse(localDate())) / 86_400_000);
}
export const timeLabel = (date: string) => date ? date.replace("T", " ").slice(0, 16) : "—";
const now = () => `${localDate()}T${new Date().toTimeString().slice(0, 8)}`;
const seed = () => {
  const names = ["김민준", "이서연", "박지훈", "최하은", "윤도현", "정수빈", "강현우", "오지은", "한지민", "조현석", "신예린", "문지호"];
  const people: Person[] = names.map((name, i) => ({
    id: `sample-${i}`, name, number: ["HB-24118", "HB-23104", "HB-22882", "HB-21431", "HB-19872"][i] ?? `HB-250${i + 10}`,
    birth: `${1987 + i}-0${i % 9 + 1}-15`, gender: ["여성", "남성", "여성", "여성", "남성"][i % 5],
    email: ["minjun.kim", "seoyeon.lee", "jihoon.park", "haeun.choi", "dohyun.yoon"][i] ? `${["minjun.kim", "seoyeon.lee", "jihoon.park", "haeun.choi", "dohyun.yoon"][i]}@hanbit.co.kr` : `staff${i + 1}@hanbit.co.kr`,
    department: departments[i % departments.length], position: positions[i % positions.length],
    joined: `${2018 + i % 7}-03-02`, registered: localDate(-i - 1),
    due: localDate([14, 7, 3, 14, 7, 14, 7, 3, 14, 21, 28, 14][i]),
    completed: [1, 3, 5, 6, 8, 10, 11].includes(i) ? localDate(-5 - i * 4) : "",
    membership: i === 11 ? "퇴사" : "재직", account: i === 11 ? "비활성" : i === 4 ? "휴면" : "활성",
  }));
  const deliveries: Delivery[] = [2, 4, 0].map((i, j) => ({
    id: `seed-send-${i}`, personId: people[i].id, name: people[i].name, number: people[i].number, title,
    date: `${localDate(-j - 1)}T09:00`, sender: actor, result: j === 1 ? "발송 실패" : "발송 성공",
    reason: j === 1 ? "샘플: 수신 서버 응답 시간 초과" : "", checked: j === 2, retries: 0,
  }));
  const exams: Entry[] = people.filter((p) => p.completed).map((p) => ({
    date: `${p.completed}T09:00`, kind: "검진 완료", target: `${p.name} · ${p.number}`, detail: "미완료 → 완료", initial: true,
  })).sort((a, b) => b.date.localeCompare(a.date));
  return {
    people, deliveries, exams,
    work: [{ date: `${localDate(-1)}T09:00`, kind: "알림 발송", target: people[2].name, detail: "샘플 검진 알림 발송" }] as Entry[],
    settings: { due: localDate(14), enabled: false, time: "09:00", channel: "사내메일", days: [14, 7, 3] } as Settings,
  };
};
export const latest = (deliveries: Delivery[], id: string) => deliveries.find((d) => d.personId === id);
export function summarize(people: Person[]) {
  const total = people.length;
  const done = people.filter((p) => p.completed).length;
  return { total, done, pending: total - done, rate: total ? (100 * done / total).toFixed(1) : "0.0" };
}
const log = (kind: string, target: string, detail: string, date = now()): Entry => ({ kind, target, detail, date });

export function useCompanyWorkspace() {
  const [data, setData] = useState(seed);
  const active = data.people.filter((p) => p.membership === "재직");
  const pending = active.filter((p) => !p.completed);
  const savePerson = (input: PersonInput, id?: string, membership?: Person["membership"]) => {
    if (data.people.some((p) => p.id !== id && (p.number.toLowerCase() === input.number.toLowerCase() || p.email.toLowerCase() === input.email.toLowerCase()))) return "이미 등록된 사원번호 또는 사내메일입니다.";
    if (input.birth >= input.joined) return "입사년월일은 생년월일 이후여야 합니다.";
    const added: Person = { ...input, id: crypto.randomUUID(), registered: localDate(), due: data.settings.due, completed: "", membership: "재직", account: "활성" };
    setData((d) => {
      const previous = d.people.find((p) => p.id === id);
      const target = `${input.name} · ${input.number}`;
      const fieldLabels: Record<keyof PersonInput, string> = { name: "이름", number: "사원번호", birth: "생년월일", gender: "성별", email: "사내메일", department: "소속부서", position: "직급", joined: "입사년월일" };
      const changed = previous ? (Object.keys(fieldLabels) as (keyof PersonInput)[]).filter((key) => previous[key] !== input[key]) : [];
      const records = previous ? [
        ...(membership && previous.membership !== membership ? [log("임직원 상태 변경", target, `${previous.membership} → ${membership}`)] : []),
        ...(changed.length ? [log("임직원 정보 수정", target, `${changed.map((key) => fieldLabels[key]).join(", ")} 변경`)] : []),
      ] : [log("임직원 등록", target, "임직원 기본 정보 등록")];
      return {
        ...d,
        people: previous ? d.people.map((p) => p.id === id ? { ...p, ...input, membership: membership ?? p.membership } : p) : [added, ...d.people],
        work: [...records, ...d.work],
      };
    });
    return "";
  };
  const changeExam = (person: Person) => {
    const completed = person.completed ? "" : localDate();
    const link = `${person.name} · ${person.number}`;
    const detail = completed ? "미완료 → 완료" : "완료 → 미완료";
    setData((d) => ({
      ...d, people: d.people.map((p) => p.id === person.id ? { ...p, completed } : p),
      exams: [log(completed ? "검진 완료" : "검진 미완료", link, detail), ...d.exams],
      work: [log("검진 상태 변경", link, detail), ...d.work],
    }));
  };
  const saveSettings = (settings: Settings) => {
    const dueChanged = settings.due !== data.settings.due;
    setData((d) => ({
      ...d, settings,
      people: dueChanged ? d.people.map((p) => p.membership === "재직" && !p.completed ? { ...p, due: settings.due } : p) : d.people,
      work: [
        ...(dueChanged ? [log("검진 마감일 변경", "재직 중인 미검진자", `${d.settings.due} → ${settings.due}`)] : []),
        log("자동 알림 설정 변경", "검진 알림", `${settings.enabled ? "사용" : "사용 안 함"} · ${settings.time} · ${settings.channel} · ${settings.days.map((n) => `D-${n}`).join(", ") || "일정 없음"}`),
        ...d.work,
      ],
    }));
  };
  const send = (ids: string[], mode: "manual" | "retry" | "auto" = "manual") => {
    const additions: Delivery[] = [];
    for (const p of pending.filter((person) => ids.includes(person.id))) {
      const previous = latest(data.deliveries, p.id);
      const remaining = daysLeft(p.due);
      const schedule = mode === "auto" ? `${p.id}/${p.due}/${remaining}` : undefined;
      if (mode === "auto" && (!data.settings.enabled || !data.settings.days.includes(remaining) || data.deliveries.some((d) => d.schedule === schedule || (d.personId === p.id && d.date.startsWith(localDate()) && d.result === "발송 성공")))) continue;
      if (mode === "retry" && previous?.result !== "발송 실패") continue;
      if (mode === "manual" && previous?.date.startsWith(localDate())) continue;
      const failed = mode !== "retry" && previous?.result === "발송 실패";
      additions.push({
        id: crypto.randomUUID(), personId: p.id, name: p.name, number: p.number, title,
        date: mode === "auto" ? `${localDate()}T${data.settings.time}` : now(),
        sender: mode === "auto" ? `자동 · ${data.settings.channel}` : actor,
        result: failed ? "발송 실패" : "발송 성공", reason: failed ? previous.reason : "",
        checked: false, retries: (previous?.retries ?? 0) + (mode === "retry" ? 1 : 0), schedule,
      });
    }
    if (!additions.length) return "발송 대상이 없거나 오늘 이미 처리했습니다.";
    setData((d) => ({
      ...d, deliveries: [...additions, ...d.deliveries],
      work: [...additions.map((entry) => ({ ...log(mode === "retry" ? "알림 재발송" : "알림 발송", `${entry.name} · ${entry.number}`, `${mode === "auto" ? "자동 발송 시연 · " : ""}${entry.result}`, entry.date), actor: entry.sender })), ...d.work],
    }));
    return `시연 발송 ${additions.length}건을 기록했습니다. 실제 알림은 전송되지 않았습니다.`;
  };
  const markRead = (id: string) => setData((d) => ({
    ...d, deliveries: d.deliveries.map((entry) => entry.id === id && entry.result === "발송 성공" ? { ...entry, checked: true } : entry),
  }));
  return { ...data, active, pending, savePerson, changeExam, saveSettings, send, markRead };
}
export type Workspace = ReturnType<typeof useCompanyWorkspace>;
