import { describe, it, expect } from 'vitest';
import {
    filterJobs,
    formatPostedDate,
    getDepartments,
    getLocations,
    sortByNewest,
} from './jobs';
import type { Job } from '../types/job';

function makeJob(slug: string, postedDate: string): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department: 'Technology',
        location: 'Remote',
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('job filters', () => {
    const jobs: Job[] = [
        { ...makeJob('tech-remote', '2027-01-01'), department: 'Technology', location: 'Remote (US & Canada)' },
        { ...makeJob('tech-seattle', '2027-01-02'), department: 'Technology', location: 'Seattle, WA, USA' },
        { ...makeJob('finance', '2027-01-03'), department: 'Finance', location: 'Seattle, WA, USA' },
    ];

    it('returns unique departments and locations', () => {
        expect(getDepartments(jobs)).toEqual(['Finance', 'Technology']);
        expect(getLocations(jobs)).toEqual([
            'Remote (US & Canada)',
            'Seattle, WA, USA',
        ]);
    });

    it('filters by department', () => {
        expect(filterJobs(jobs, 'Technology').map((job) => job.slug)).toEqual([
            'tech-remote',
            'tech-seattle',
        ]);
    });

    it('filters by location', () => {
        expect(filterJobs(jobs, '', 'Seattle, WA, USA').map((job) => job.slug)).toEqual([
            'tech-seattle',
            'finance',
        ]);
    });

    it('filters by department and location together', () => {
        expect(
            filterJobs(jobs, 'Technology', 'Seattle, WA, USA').map((job) => job.slug),
        ).toEqual(['tech-seattle']);
    });

    it('can reset filters and return an empty result', () => {
        expect(filterJobs(jobs).length).toBe(3);
        expect(filterJobs(jobs, 'Security')).toEqual([]);
    });
});

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});
