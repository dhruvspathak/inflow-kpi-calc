import React, { useState, useMemo } from 'react';

interface KPIItem {
  id: string;
  name: string;
  category: 'Base' | 'Stretch';
  target: number;
  weight: number;
  cap: number | null;
}

interface KPIRow extends KPIItem {
  ach: number;
  rawScore: number;
  effectiveScore: number;
  weightedScore: number;
}

interface Calculations {
  rows: KPIRow[];
  baseScore: number;
  stretchScore: number;
  totalScore: number;
  baseEligible: boolean;
  stretchEligible: boolean;
  bonus: number;
}

export default function KPICalculator() {
  const kpiConfig: KPIItem[] = [
    {
      id: 'T1',
      name: 'CP Training & Enablement',
      category: 'Base',
      target: 8,
      weight: 20,
      cap: 100,
    },
    {
      id: 'T2',
      name: 'CP Training Experience Rating',
      category: 'Base',
      target: 5,
      weight: 10,
      cap: 100,
    },
    {
      id: 'T5',
      name: 'EC Opportunities',
      category: 'Base',
      target: 14,
      weight: 20,
      cap: 100,
    },
    {
      id: 'T6',
      name: 'EC Opportunity Conversion',
      category: 'Base',
      target: 4,
      weight: 30,
      cap: 100,
    },
    {
      id: 'T8',
      name: 'Portfolio Coverage',
      category: 'Base',
      target: 4,
      weight: 10,
      cap: 100,
    },
    {
      id: 'T9',
      name: 'FM Overall Satisfaction Rating',
      category: 'Base',
      target: 5,
      weight: 10,
      cap: 100,
    },
    {
      id: 'T7',
      name: 'EC Opportunity Conversion Plus',
      category: 'Stretch',
      target: 10,
      weight: 100,
      cap: null,
    },
  ];

  const initialAchievements: Record<string, number> = {
    T1: 8,
    T2: 5,
    T5: 14,
    T6: 4,
    T8: 4,
    T9: 5,
    T7: 10,
  };

  const [achievements, setAchievements] = useState<Record<string, number>>(initialAchievements);

  const updateAchievement = (id: string, value: string | number): void => {
    const numeric = Number(value);
    setAchievements((prev: Record<string, number>) => ({
      ...prev,
      [id]: isNaN(numeric) ? 0 : numeric,
    }));
  };

  const calculations = useMemo<Calculations>(() => {
    let baseScore = 0;
    let stretchScore = 0;

    const rows = kpiConfig.map((item) => {
      const ach = Number(achievements[item.id] || 0);
      const rawScore = (ach / item.target) * 100;

      const effectiveScore = item.cap
        ? Math.min(rawScore, item.cap)
        : rawScore;

      const weightedScore = (effectiveScore * item.weight) / 100;

      if (item.category === 'Base') {
        baseScore += weightedScore;
      } else {
        stretchScore += weightedScore;
      }

      return {
        ...item,
        ach,
        rawScore,
        effectiveScore,
        weightedScore,
      };
    });

    const totalScore = baseScore + stretchScore;

    const baseEligible = baseScore >= 70;
    const stretchEligible = baseScore >= 70;

    let bonus = 0;

    if (totalScore >= 250) {
      bonus = 60000;
    } else if (totalScore >= 200) {
      bonus = 40000;
    } else if (totalScore >= 150) {
      bonus = 20000;
    }

    return {
      rows,
      baseScore,
      stretchScore,
      totalScore,
      baseEligible,
      stretchEligible,
      bonus,
    };
  }, [achievements]);

  const resetCalculator = (): void => {
    setAchievements(initialAchievements);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto max-w-7xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              FY27 TBU KPI Calculator
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Based on the “May FY27 – Tech BU KPI Plan – Field Presales Team” document.
            </p>
          </div>

          <button
            onClick={resetCalculator}
            className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:scale-105"
          >
            Reset Sample Values
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-yellow-300 text-slate-900">
                <th className="border px-4 py-3 text-left">ID</th>
                <th className="border px-4 py-3 text-left">KPI</th>
                <th className="border px-4 py-3">Category</th>
                <th className="border px-4 py-3">Target</th>
                <th className="border px-4 py-3">Achievement</th>
                <th className="border px-4 py-3">Score %</th>
                <th className="border px-4 py-3">Weight %</th>
                <th className="border px-4 py-3">Weighted Score</th>
              </tr>
            </thead>

            <tbody>
              {calculations.rows.map((row: KPIRow) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="border px-4 py-3 font-semibold">{row.id}</td>
                  <td className="border px-4 py-3">{row.name}</td>
                  <td className="border px-4 py-3 text-center">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        row.category === 'Base'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {row.category}
                    </span>
                  </td>
                  <td className="border px-4 py-3 text-center font-medium">
                    {row.target}
                  </td>
                  <td className="border px-4 py-3 text-center">
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={achievements[row.id]}
                      onChange={(e) => updateAchievement(row.id, e.target.value)}
                      className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-center focus:border-slate-700 focus:outline-none"
                    />
                  </td>
                  <td className="border px-4 py-3 text-center font-semibold">
                    {row.effectiveScore.toFixed(2)}%
                    {row.rawScore > row.effectiveScore && (
                      <div className="mt-1 text-xs text-orange-600">
                        Raw: {row.rawScore.toFixed(2)}%
                      </div>
                    )}
                  </td>
                  <td className="border px-4 py-3 text-center">
                    {row.weight}%
                  </td>
                  <td className="border px-4 py-3 text-center font-bold">
                    {row.weightedScore.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
            <div className="text-sm font-medium text-slate-500">
              Base KPI Score
            </div>
            <div className="mt-2 text-4xl font-bold">
              {calculations.baseScore.toFixed(2)}%
            </div>
            <div
              className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                calculations.baseEligible
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {calculations.baseEligible
                ? 'Eligible for Base Variable Pay'
                : 'Below 70% Threshold'}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
            <div className="text-sm font-medium text-slate-500">
              Stretch KPI Score
            </div>
            <div className="mt-2 text-4xl font-bold">
              {calculations.stretchScore.toFixed(2)}%
            </div>
            <div
              className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                calculations.stretchEligible
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {calculations.stretchEligible
                ? 'Stretch KPI Active'
                : 'Base KPI below 70%'}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm">
            <div className="text-sm font-medium text-slate-300">
              Combined KPI Score
            </div>
            <div className="mt-2 text-4xl font-bold">
              {calculations.totalScore.toFixed(2)}%
            </div>
            <div className="mt-3 text-xs text-slate-300">
              Base + Stretch combined score
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-emerald-50 p-6 shadow-sm">
            <div className="text-sm font-medium text-emerald-700">
              High Performance Bonus
            </div>
            <div className="mt-2 text-4xl font-bold text-emerald-900">
              ₹{calculations.bonus.toLocaleString('en-IN')}
            </div>
            <div className="mt-3 text-xs text-emerald-700">
              150% = ₹20K · 200% = ₹40K · 250% = ₹60K
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="text-lg font-bold text-amber-900">
            Calculation Logic Implemented
          </h2>

          <ul className="mt-4 space-y-2 text-sm leading-6 text-amber-900">
            <li>
              • Score % = (Achievement ÷ Target) × 100
            </li>
            <li>
              • Base KPI rows are capped at 100% payout as specified in the document.
            </li>
            <li>
              • Stretch KPI (T7) is uncapped and contributes beyond 100%.
            </li>
            <li>
              • Weighted Score = (Score % × Weight %) ÷ 100
            </li>
            <li>
              • Minimum 70% Base KPI score required for Base/Stretch eligibility.
            </li>
            <li>
              • High-performance bonus thresholds are calculated using combined annual-equivalent KPI achievement logic.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
