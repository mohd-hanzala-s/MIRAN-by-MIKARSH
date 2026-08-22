/**
 * MIRAN Brand Configuration
 * Authoritative brand identity for MIRAN by MIKARSH.
 *
 * MIRAN: Mapping Intelligence for Role Architecture and Needs
 * Tagline: See Your Roles. Shape Your Organization by MIKARSH.
 */

export interface MiranBrandConfig {
  name: string;
  parentBrand: string;
  fullName: string;
  acronym: string;
  tagline: string;
  brandEssence: string;
  category: string;
  mission: string;
  pillars: string[];
  colors: {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    navy: string;
    indigo: string;
    teal: string;
    blue: string;
    softBg: string;
    darkBg: string;
  };
}

export const MIRAN_BRAND: MiranBrandConfig = {
  name: 'MIRAN',
  parentBrand: 'by MIKARSH',
  fullName: 'MIRAN by MIKARSH',
  acronym: 'Mapping Intelligence for Role Architecture and Needs',
  tagline: 'See Your Roles. Shape Your Organization by MIKARSH.',
  brandEssence: 'Make organizational complexity visible, understandable, and actionable.',
  category: 'Organizational Intelligence & Workforce Architecture Platform',
  mission: 'Empowering leadership with a structured intelligence layer over workforce roles, capability networks, and organizational transformation.',
  pillars: [
    'Job Architecture & Role Taxonomy',
    'Role Mapping & Capability Networks',
    'Role Duplication & Overlap Analysis',
    'Skills Mapping & Competency Intelligence',
    'Organizational Design & Delayering',
    'Workforce Structure & Succession Bench'
  ],
  colors: {
    primary: '#0D9488',
    primaryDark: '#0F766E',
    primaryLight: '#2DD4BF',
    navy: '#0B132B',
    indigo: '#4F46E5',
    teal: '#0D9488',
    blue: '#2563EB',
    softBg: '#F8FAFC',
    darkBg: '#090E1A'
  }
};

export const NAYAR_BRAND = MIRAN_BRAND;

export default MIRAN_BRAND;
