"use client";
import { Course } from '../lib/store';

interface Props {
  course: Course;
}

export default function CourseCard({ course }: Props) {
  return (
    <div className="border border-gray-200 p-4 rounded-md bg-white shadow-sm">
      <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
      {course.description && (
        <p className="text-sm text-gray-700 mb-2 line-clamp-3">{course.description}</p>
      )}
      <div className="text-xs text-gray-600 space-x-2 mb-2">
        {course.duration && <span>Trukmė: {course.duration}</span>}
        {course.price && <span>Kaina: {course.price}</span>}
        {course.format && <span>Formatas: {course.format}</span>}
        {course.city && <span>Miestas: {course.city}</span>}
        {course.language && <span>Kalba: {course.language}</span>}
        {course.startDate && <span>Pradžia: {course.startDate}</span>}
      </div>
      {course.tags && (
        <div className="text-xs text-gray-500 mb-2">
          Žymos: {course.tags.join(', ')}
        </div>
      )}
      <a
        href={course.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 text-sm underline"
      >
        Peržiūrėti bit.lt
      </a>
      {typeof course.confidence === 'number' && (
        <div className="text-xs text-gray-500 mt-2">
          Konfidencijos rodiklis: {course.confidence.toFixed(2)}
        </div>
      )}
    </div>
  );
}
