/**
 * Demo Data Generator Service
 *
 * Creates realistic test households with people of varying ages
 * and eligibility profiles for demonstration and testing purposes.
 */

import type { CreateHousehold } from '../../generated/api/schemas/Household.js';
import type { CreatePerson } from '../../generated/api/schemas/Person.js';

// Lazy import to avoid circular dependencies
let _repositories: any = null;

async function getRepositories() {
  if (!_repositories) {
    const mod = await import('../../runtime/repositories.js');
    _repositories = mod.repositories;
  }
  return _repositories;
}

// 2024 Federal Poverty Level guidelines
const FPL_2024: Record<number, number> = {
  1: 15060,
  2: 20440,
  3: 25820,
  4: 31200,
  5: 36580,
  6: 41960,
  7: 47340,
  8: 52720,
};

// Each additional person adds this amount
const FPL_PER_ADDITIONAL = 5380;

function getFplAmount(householdSize: number): number {
  if (householdSize <= 8) {
    return FPL_2024[householdSize];
  }
  return FPL_2024[8] + (householdSize - 8) * FPL_PER_ADDITIONAL;
}

// Demo household scenarios
interface DemoScenario {
  name: string;
  description: string;
  county: string;
  receivesSNAP: boolean;
  receivesTANF: boolean;
  receivesSSI: boolean;
  homeless: boolean;
  veteranHousehold: boolean;
  fplPercent: number; // Income as percentage of FPL
  members: PersonTemplate[];
}

interface PersonTemplate {
  relationship: 'head_of_household' | 'spouse' | 'partner' | 'child' | 'parent' | 'grandparent' | 'grandchild' | 'sibling' | 'other_relative' | 'unrelated';
  gender: 'male' | 'female';
  ageRange: [number, number]; // [min, max] age
  disabled?: boolean;
  disabilityType?: string[];
  fosterChild?: boolean;
  veteran?: boolean;
}

// First names by gender for realistic data
const FIRST_NAMES_MALE = ['James', 'Michael', 'Robert', 'David', 'William', 'John', 'Carlos', 'Marcus', 'Antonio', 'Daniel', 'Liam', 'Noah', 'Ethan', 'Mason', 'Lucas'];
const FIRST_NAMES_FEMALE = ['Maria', 'Jennifer', 'Patricia', 'Linda', 'Elizabeth', 'Sarah', 'Angela', 'Jasmine', 'Michelle', 'Ashley', 'Emma', 'Olivia', 'Sophia', 'Mia', 'Ava'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Thompson', 'White', 'Lopez', 'Lee', 'Walker'];

// Service area counties
const SERVICE_AREA_COUNTIES = ['Burke', 'Caldwell', 'Alexander'];
const PARTIAL_SERVICE_COUNTIES = ['Catawba', 'McDowell', 'Wilkes'];

// Demo scenarios matching the plan
const DEMO_SCENARIOS: DemoScenario[] = [
  {
    name: 'Young Family',
    description: 'Low-income SNAP family with young children - eligible for most programs',
    county: 'Burke',
    receivesSNAP: true,
    receivesTANF: false,
    receivesSSI: false,
    homeless: false,
    veteranHousehold: false,
    fplPercent: 80,
    members: [
      { relationship: 'head_of_household', gender: 'male', ageRange: [30, 35] },
      { relationship: 'spouse', gender: 'female', ageRange: [28, 33] },
      { relationship: 'child', gender: 'female', ageRange: [3, 5] },
      { relationship: 'child', gender: 'male', ageRange: [1, 3] },
    ],
  },
  {
    name: 'Senior Couple',
    description: 'Senior household on SSI - eligible for senior programs and energy assistance',
    county: 'Burke',
    receivesSNAP: false,
    receivesTANF: false,
    receivesSSI: true,
    homeless: false,
    veteranHousehold: false,
    fplPercent: 88,
    members: [
      { relationship: 'head_of_household', gender: 'male', ageRange: [70, 75], disabled: true, disabilityType: ['mobility'] },
      { relationship: 'spouse', gender: 'female', ageRange: [66, 70] },
    ],
  },
  {
    name: 'Single Mom + Infant',
    description: 'Single parent with infant on SNAP/TANF - Early Head Start eligible',
    county: 'Caldwell',
    receivesSNAP: true,
    receivesTANF: true,
    receivesSSI: false,
    homeless: false,
    veteranHousehold: false,
    fplPercent: 59,
    members: [
      { relationship: 'head_of_household', gender: 'female', ageRange: [22, 26] },
      { relationship: 'child', gender: 'female', ageRange: [0, 2] },
    ],
  },
  {
    name: 'Middle Income Family',
    description: 'Middle-income family - limited program eligibility, VITA eligible',
    county: 'Burke',
    receivesSNAP: false,
    receivesTANF: false,
    receivesSSI: false,
    homeless: false,
    veteranHousehold: false,
    fplPercent: 174,
    members: [
      { relationship: 'head_of_household', gender: 'male', ageRange: [38, 42] },
      { relationship: 'spouse', gender: 'female', ageRange: [36, 40] },
      { relationship: 'child', gender: 'male', ageRange: [9, 12] },
    ],
  },
  {
    name: 'Veteran Family',
    description: 'Veteran household - eligible for veteran programs and some energy assistance',
    county: 'Alexander',
    receivesSNAP: false,
    receivesTANF: false,
    receivesSSI: false,
    homeless: false,
    veteranHousehold: true,
    fplPercent: 103,
    members: [
      { relationship: 'head_of_household', gender: 'male', ageRange: [43, 47], veteran: true },
      { relationship: 'spouse', gender: 'female', ageRange: [40, 45] },
      { relationship: 'child', gender: 'female', ageRange: [15, 17] },
      { relationship: 'child', gender: 'male', ageRange: [13, 15] },
    ],
  },
  {
    name: 'Multi-Generational',
    description: 'Multi-generational household - tests all age ranges and program types',
    county: 'Burke',
    receivesSNAP: true,
    receivesTANF: false,
    receivesSSI: false,
    homeless: false,
    veteranHousehold: false,
    fplPercent: 91,
    members: [
      { relationship: 'grandparent', gender: 'male', ageRange: [63, 67] },
      { relationship: 'grandparent', gender: 'female', ageRange: [60, 64] },
      { relationship: 'head_of_household', gender: 'male', ageRange: [36, 40] },
      { relationship: 'spouse', gender: 'female', ageRange: [33, 37] },
      { relationship: 'child', gender: 'female', ageRange: [7, 9] },
      { relationship: 'child', gender: 'male', ageRange: [4, 6] },
    ],
  },
];

export interface GenerationResult {
  households_created: number;
  people_created: number;
  household_ids: string[];
  message: string;
}

export interface ClearResult {
  households_deleted: number;
  people_deleted: number;
  message: string;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePhoneNumber(): string {
  const areaCode = randomInt(200, 999);
  const exchange = randomInt(200, 999);
  const subscriber = randomInt(1000, 9999);
  return `(${areaCode}) ${exchange}-${subscriber}`;
}

function generateDateOfBirth(minAge: number, maxAge: number): string {
  const age = randomInt(minAge, maxAge);
  const today = new Date();
  const birthYear = today.getFullYear() - age;
  const birthMonth = randomInt(1, 12);
  const birthDay = randomInt(1, 28); // Use 28 to avoid invalid dates
  return `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`;
}

function generateStreetAddress(): string {
  const streetNumber = randomInt(100, 9999);
  const streets = ['Main St', 'Oak Ave', 'Cedar Ln', 'Maple Dr', 'Pine Rd', 'Church St', 'Mill Rd', 'Hickory Ln', 'Mountain View Dr', 'River Rd'];
  return `${streetNumber} ${randomElement(streets)}`;
}

function generateCity(county: string): string {
  const citiesByCounty: Record<string, string[]> = {
    'Burke': ['Morganton', 'Valdese', 'Hildebran', 'Connelly Springs', 'Drexel'],
    'Caldwell': ['Lenoir', 'Hudson', 'Granite Falls', 'Sawmills', 'Gamewell'],
    'Alexander': ['Taylorsville', 'Hiddenite', 'Stony Point', 'Bethlehem'],
    'Catawba': ['Hickory', 'Newton', 'Conover', 'Claremont', 'Maiden'],
    'McDowell': ['Marion', 'Old Fort'],
    'Wilkes': ['Wilkesboro', 'North Wilkesboro'],
  };
  return randomElement(citiesByCounty[county] || ['Morganton']);
}

function generateEmail(firstName: string, lastName: string): string {
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
  const separator = randomElement(['.', '_', '']);
  const number = randomInt(1, 99);
  return `${firstName.toLowerCase()}${separator}${lastName.toLowerCase()}${number}@${randomElement(domains)}`;
}

export class DemoDataGenerator {
  private counter = 0;

  /**
   * Generate demo households based on predefined scenarios
   */
  async generateDemoData(count: number = 5): Promise<GenerationResult> {
    const householdIds: string[] = [];
    let totalPeople = 0;

    // Use scenarios in order, cycling if count > scenarios length
    for (let i = 0; i < count; i++) {
      const scenario = DEMO_SCENARIOS[i % DEMO_SCENARIOS.length];
      const result = await this.createHouseholdFromScenario(scenario);
      householdIds.push(result.householdId);
      totalPeople += result.peopleCount;
    }

    return {
      households_created: count,
      people_created: totalPeople,
      household_ids: householdIds,
      message: `Successfully created ${count} demo households with ${totalPeople} people`,
    };
  }

  /**
   * Clear all demo-generated data (households with DEMO- prefix)
   */
  async clearDemoData(): Promise<ClearResult> {
    const repositories = await getRepositories();
    // Find all demo households
    const allHouseholds = await repositories.household.findAll({ limit: 1000 });
    const demoHouseholds = allHouseholds.data.filter(h =>
      h.household_number.startsWith('DEMO-')
    );

    let peopleDeleted = 0;

    // Delete people first (foreign key constraint)
    for (const household of demoHouseholds) {
      const people = await repositories.person.findByHouseholdId(household.id);
      for (const person of people) {
        await repositories.person.delete(person.id);
        peopleDeleted++;
      }
    }

    // Delete households
    for (const household of demoHouseholds) {
      await repositories.household.delete(household.id);
    }

    return {
      households_deleted: demoHouseholds.length,
      people_deleted: peopleDeleted,
      message: `Successfully deleted ${demoHouseholds.length} demo households and ${peopleDeleted} people`,
    };
  }

  /**
   * Create a household from a scenario template
   */
  private async createHouseholdFromScenario(scenario: DemoScenario): Promise<{ householdId: string; peopleCount: number }> {
    const repositories = await getRepositories();
    this.counter++;
    const householdNumber = `DEMO-${String(this.counter).padStart(4, '0')}`;
    const lastName = randomElement(LAST_NAMES);
    const householdSize = scenario.members.length;

    // Calculate income based on FPL percentage
    const fplAmount = getFplAmount(householdSize);
    const income = Math.round(fplAmount * (scenario.fplPercent / 100));

    const city = generateCity(scenario.county);
    const address = `${generateStreetAddress()}, ${city}, NC 28655`;
    const today = new Date().toISOString().split('T')[0];

    const householdData: CreateHousehold = {
      household_number: householdNumber,
      primary_address: address,
      mailing_address: null,
      phone_primary: generatePhoneNumber(),
      phone_secondary: null,
      email: null,
      preferred_contact_method: 'phone',
      preferred_language: 'english',
      other_language: null,
      household_size: householdSize,
      total_annual_income: income,
      income_verified_date: today,
      income_verification_expiry: null,
      county: scenario.county,
      homeless: scenario.homeless,
      veteran_household: scenario.veteranHousehold,
      receives_snap: scenario.receivesSNAP,
      receives_tanf: scenario.receivesTANF,
      receives_ssi: scenario.receivesSSI,
      consent_share_information: true,
      consent_date: today,
      status: 'active',
    };

    const household = await repositories.household.create(householdData);

    // Create people for this household
    let peopleCreated = 0;
    for (const memberTemplate of scenario.members) {
      await this.createPersonFromTemplate(household.id, lastName, memberTemplate);
      peopleCreated++;
    }

    // Update household email from head of household
    const headFirstName = FIRST_NAMES_MALE[0]; // We'll use first available for simplicity
    await repositories.household.update(household.id, household.version, {
      email: generateEmail(headFirstName, lastName),
    });

    return {
      householdId: household.id,
      peopleCount: peopleCreated,
    };
  }

  /**
   * Create a person from a template
   */
  private async createPersonFromTemplate(
    householdId: string,
    lastName: string,
    template: PersonTemplate
  ): Promise<void> {
    const repositories = await getRepositories();
    const firstNames = template.gender === 'male' ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE;
    const firstName = randomElement(firstNames);
    const dob = generateDateOfBirth(template.ageRange[0], template.ageRange[1]);

    // Calculate age from DOB
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    if (today.getMonth() < birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
      age--;
    }

    const personData: CreatePerson = {
      household_id: householdId,
      first_name: firstName,
      middle_name: null,
      last_name: lastName,
      suffix: null,
      date_of_birth: dob,
      age: age,
      ssn: null,
      gender: template.gender,
      race: null,
      ethnicity: randomElement(['hispanic_latino', 'not_hispanic_latino']),
      relationship_to_head: template.relationship,
      roles: null,
      primary_language: 'english',
      disabled: template.disabled || false,
      disability_type: template.disabilityType || null,
      foster_child: template.fosterChild || false,
      homeless: false,
      veteran: template.veteran || false,
      email: template.relationship === 'head_of_household' || template.relationship === 'spouse'
        ? generateEmail(firstName, lastName)
        : null,
      phone: template.relationship === 'head_of_household' || template.relationship === 'spouse'
        ? generatePhoneNumber()
        : null,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      emergency_contact_relationship: null,
    };

    await repositories.person.create(personData);
  }
}

// Export singleton instance
export const demoDataGenerator = new DemoDataGenerator();
