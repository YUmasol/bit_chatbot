"use client";
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useStore } from '../lib/store';

interface Question {
  key: string;
  label: string;
  type: 'radio' | 'likert' | 'checkbox' | 'text';
  options?: { value: string; label: string }[];
  scale?: number[];
  category?: string;
  required?: boolean;
}

const questions: Question[] = [
  {
    key: 'programming_experience',
    label: 'Kiek metų programavimo patirties turite?',
    type: 'radio',
    options: [
      { value: '0', label: 'Nėra' },
      { value: '1', label: '<1 metų' },
      { value: '2', label: '1-2 metų' },
      { value: '3', label: '>2 metų' },
    ],
    category: 'programming',
    required: false,
  },
  {
    key: 'programming_stack',
    label: 'Kuriomis technologijomis domitės? (galima pasirinkti kelias)',
    type: 'checkbox',
    options: [
      { value: 'javascript', label: 'JavaScript' },
      { value: 'python', label: 'Python' },
      { value: 'java', label: 'Java' },
      { value: 'csharp', label: 'C#' },
      { value: 'other', label: 'Kitos' },
    ],
    category: 'programming',
    required: false,
  },
  {
    key: 'data_skills',
    label: 'Kaip vertinate savo analitikos/duomenų įgūdžius (Excel/SQL/Python)?',
    type: 'likert',
    scale: [1, 2, 3, 4, 5],
    category: 'data',
    required: false,
  },
  {
    key: 'devops_skills',
    label: 'Kaip vertinate savo DevOps/Cloud žinias?',
    type: 'likert',
    scale: [1, 2, 3, 4, 5],
    category: 'devops',
    required: false,
  },
  {
    key: 'design_interest',
    label: 'Ar domina UI/UX dizainas?',
    type: 'radio',
    options: [
      { value: 'yes', label: 'Taip' },
      { value: 'no', label: 'Ne' },
    ],
    category: 'design',
    required: false,
  },
  {
    key: 'pm_experience',
    label: 'Ar turite projektų/produktų valdymo patirties?',
    type: 'radio',
    options: [
      { value: 'none', label: 'Neturiu' },
      { value: 'little', label: 'Šiek tiek' },
      { value: 'experienced', label: 'Patyręs' },
    ],
    category: 'pm',
    required: false,
  },
  {
    key: 'marketing_knowledge',
    label: 'Ar turite marketingo/SEO žinių?',
    type: 'radio',
    options: [
      { value: 'none', label: 'Neturiu' },
      { value: 'basic', label: 'Pagrindines' },
      { value: 'advanced', label: 'Pažengęs' },
    ],
    category: 'marketing',
    required: false,
  },
  {
    key: 'weekly_time',
    label: 'Kiek valandų per savaitę galite skirti mokymams?',
    type: 'radio',
    options: [
      { value: '5', label: 'Iki 5 val.' },
      { value: '10', label: '5–10 val.' },
      { value: '20', label: '10–20 val.' },
      { value: '40', label: '>20 val.' },
    ],
    required: false,
  },
  {
    key: 'preferred_format',
    label: 'Koks mokymosi formatas jums tinkamas?',
    type: 'radio',
    options: [
      { value: 'online', label: 'Online' },
      { value: 'onsite', label: 'Vietoje' },
      { value: 'both', label: 'Nesvarbu' },
    ],
    required: false,
  },
  {
    key: 'learning_goal',
    label: 'Koks jūsų tikslas?',
    type: 'radio',
    options: [
      { value: 'career_change', label: 'Karjeros keitimas' },
      { value: 'upskill', label: 'Įgūdžių tobulinimas' },
      { value: 'hobby', label: 'Hobis' },
    ],
    required: false,
  },
  {
    key: 'city',
    label: 'Kuriame mieste norėtumėte mokytis?',
    type: 'radio',
    options: [
      { value: 'vilnius', label: 'Vilnius' },
      { value: 'kaunas', label: 'Kaunas' },
      { value: 'klaipeda', label: 'Klaipėda' },
      { value: 'any', label: 'Nesvarbu' },
    ],
    required: false,
  },
  {
    key: 'language',
    label: 'Kokia kalba jums priimtina?',
    type: 'radio',
    options: [
      { value: 'lt', label: 'Lietuvių' },
      { value: 'en', label: 'Anglų' },
      { value: 'any', label: 'Nesvarbu' },
    ],
    required: false,
  },
  {
    key: 'budget',
    label: 'Koks jūsų biudžetas kursams (Eur)?',
    type: 'radio',
    options: [
      { value: '0', label: 'Iki 100' },
      { value: '500', label: '100–500' },
      { value: '1000', label: '500–1000' },
      { value: '2000', label: '>1000' },
    ],
    required: false,
  },
];

export default function TestWizard() {
  const { setRecommendedCourses, setShowTest, setTestProfile } = useStore();
  const [step, setStep] = useState(0);
  const form = useForm({ defaultValues: {} as Record<string, any> });
  const questionsPerPage = 4;
  const pages = Math.ceil(questions.length / questionsPerPage);

  const currentQuestions = questions.slice(
    step * questionsPerPage,
    (step + 1) * questionsPerPage,
  );

  const onSubmit = async (values: Record<string, any>) => {
    // Compute profile
    const profile: any = {
      programming: 0,
      data: 0,
      devops: 0,
      design: 0,
      pm: 0,
      marketing: 0,
    };
    questions.forEach((q) => {
      const val = values[q.key];
      if (val == null) return;
      let score = 0;
      if (q.type === 'likert') {
        score = parseInt(val) * 20;
      } else if (q.type === 'radio') {
        // map values to scores heuristically
        score = parseInt(val) * 25 || (val === 'yes' ? 100 : val === 'no' ? 0 : 50);
      } else if (q.type === 'checkbox') {
        score = Array.isArray(val) ? (val.length / (q.options?.length || 1)) * 100 : 0;
      }
      if (q.category) {
        profile[q.category] += score;
      }
    });
    // normalise 0-100
    Object.keys(profile).forEach((key) => {
      profile[key] = Math.min(100, Math.round(profile[key] / 2));
    });
    // Additional preferences
    profile.city = values.city;
    profile.format = values.preferred_format;
    profile.priceMax = values.budget ? parseInt(values.budget) : undefined;
    profile.language = values.language;
    setTestProfile(profile);
    try {
      const res = await fetch('/api/test/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: values }),
      });
      const data = await res.json();
      if (data.recommended) {
        setRecommendedCourses(data.recommended);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setShowTest(false);
    }
  };

  const nextStep = () => {
    setStep((prev) => Math.min(prev + 1, pages - 1));
  };
  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  return (
    <form
      onSubmit={form.handleSubmit((values) => {
        if (step < pages - 1) {
          nextStep();
        } else {
          onSubmit(values);
        }
      })}
    >
      <div className="space-y-4">
        {currentQuestions.map((q) => (
          <div key={q.key} className="p-2 bg-gray-100 rounded-md">
            <label className="font-medium block mb-1">{q.label}</label>
            {q.type === 'radio' && (
              <div className="space-y-1">
                {q.options?.map((opt) => (
                  <label key={opt.value} className="flex items-center text-sm">
                    <input
                      type="radio"
                      value={opt.value}
                      {...form.register(q.key)}
                      className="mr-2"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            )}
            {q.type === 'checkbox' && (
              <div className="space-y-1">
                {q.options?.map((opt) => (
                  <label key={opt.value} className="flex items-center text-sm">
                    <input
                      type="checkbox"
                      value={opt.value}
                      {...form.register(q.key)}
                      className="mr-2"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            )}
            {q.type === 'likert' && (
              <div className="flex space-x-2">
                {q.scale?.map((n) => (
                  <label key={n} className="flex flex-col items-center text-xs">
                    <input
                      type="radio"
                      value={n}
                      {...form.register(q.key)}
                    />
                    <span>{n}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="flex justify-between mt-4">
          {step > 0 && (
            <button
              type="button"
              className="px-4 py-2 bg-gray-300 rounded-md"
              onClick={prevStep}
            >
              Atgal
            </button>
          )}
          {step < pages - 1 && (
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">
              Toliau
            </button>
          )}
          {step === pages - 1 && (
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md">
              Pateikti
            </button>
          )}
        </div>
        <div className="text-center text-xs text-gray-500">
          {step + 1}/{pages}
        </div>
      </div>
    </form>
  );
}
