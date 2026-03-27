export class SmartDefaultsEngine {
  constructor(private parameters: Record<string, any>) {}

  /**
   * Infers faker rule from field name, type, and constraints
   */
  inferRule(fieldName: string, fieldType: string, constraints: any): string {
    // Skip computed fields
    if (constraints.computed) {
      return 'SKIP_COMPUTED';
    }

    // User fields (audit) - reference platform.users
    if (fieldName === 'created_by' || fieldName === 'updated_by') {
      return this.parameters.systemUserId || '00000000-0000-0000-0000-000000000001';
    }

    // Enum constraints
    if (constraints.type === 'enum' && constraints.values) {
      return `{{random.arrayElement(['${constraints.values.join("', '")}'])}}`;
    }

    // Field name patterns (most specific first)
    const nameRules: Record<string, string> = {
      'email': '{{internet.email}}',
      'phone': '{{phone.number}}',
      'title': '{{lorem.sentence}}',
      'description': '{{lorem.paragraph}}',
      'notes': '{{lorem.paragraph}}',
      'name': '{{person.fullName}}',
      'first_name': '{{person.firstName}}',
      'last_name': '{{person.lastName}}',
      'username': '{{internet.userName}}',
      'latitude': '{{location.latitude}}',
      'longitude': '{{location.longitude}}',
      'address': '{{location.streetAddress}}',
      'city': '{{location.city}}',
      'state': '{{location.state}}',
      'zip': '{{location.zipCode}}',
      'country': '{{location.country}}'
    };

    for (const [pattern, rule] of Object.entries(nameRules)) {
      if (fieldName.includes(pattern)) {
        return rule;
      }
    }

    // Type-based defaults with constraints
    switch (fieldType) {
      case 'string':
        return '{{lorem.word}}';

      case 'number':
      case 'integer':
        const min = constraints.min !== undefined ? constraints.min : 0;
        const max = constraints.max !== undefined ? constraints.max : 1000;
        return `{{number.int({ min: ${min}, max: ${max} })}}`;

      case 'boolean':
        return '{{datatype.boolean}}';

      case 'date':
      case 'datetime':
        return '{{date.recent}}';

      default:
        return '{{lorem.word}}';
    }
  }
}
