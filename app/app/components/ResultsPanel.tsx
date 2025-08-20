"use client";

import TestWizard from './TestWizard';
import CourseCard from './CourseCard';
import LeadForm from './LeadForm';
import { useStore } from '../lib/store';
import { useState } from 'react';

export default function ResultsPanel() {
  const {
    recommendedCourses,
    showTest,
    setShowTest,
    leadSubmitted,
  } = useStore();
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div>
      {!showTest && (
        <button
          className="mb-4 bg-green-600 text-white px-4 py-2 rounded-md w-full"
          onClick={() => setShowTest(true)}
        >
          Pradėti kompetencijų testą
        </button>
      )}
      {showTest && <TestWizard />}
      {recommendedCourses && recommendedCourses.length > 0 && (
        <div className="mt-4 space-y-4">
          <h2 className="text-lg font-semibold">Rekomenduojami kursai</h2>
          <button
            className="text-sm text-blue-600 underline"
            onClick={() => setShowFilters((val) => !val)}
          >
            {showFilters ? 'Slėpti filtrus' : 'Refine recommendations'}
          </button>
          {showFilters && (
            <div className="mb-4 space-y-2">
              {/* In real implementation these would filter courses in API */}
              <label className="block">
                <input type="checkbox" className="mr-2" /> Tik nemokami (jei kaina nurodyta)
              </label>
              <label className="block">
                <input type="checkbox" className="mr-2" /> Tik online
              </label>
              <label className="block">
                <input type="checkbox" className="mr-2" /> Vilnius
              </label>
            </div>
          )}
          {recommendedCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
          {!leadSubmitted && <LeadForm />}
        </div>
      )}
    </div>
  );
}
