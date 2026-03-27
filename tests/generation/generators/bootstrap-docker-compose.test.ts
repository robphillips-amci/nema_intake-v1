import { describe, it, expect } from 'vitest';
import { BootstrapGenerator } from '../../../src/generation/generators/bootstrap/BootstrapGenerator';
import { parse as parseYaml } from 'yaml';

describe('BootstrapGenerator Docker Compose', () => {
  it('should generate docker-compose.test.yml with correct port', () => {
    const generator = new BootstrapGenerator('emergency-mgmt', []);
    const files = generator.generateRuntimeFiles();

    const dockerComposeFile = files.find(f => f.filename === 'docker-compose.test.yml');
    expect(dockerComposeFile).toBeDefined();

    const parsed = parseYaml(dockerComposeFile!.content);
    expect(parsed.services['emergency-mgmt-test-db']).toBeDefined();

    const dbService = parsed.services['emergency-mgmt-test-db'];
    expect(dbService.image).toBe('postgres:16-alpine');
    expect(dbService.container_name).toBe('emergency-mgmt-test-db');
    expect(dbService.environment).toMatchObject({
      POSTGRES_USER: 'test_user',
      POSTGRES_PASSWORD: 'test_password',
      POSTGRES_DB: 'test_db',
    });
  });

  it('should use unique port per app', () => {
    const generator1 = new BootstrapGenerator('app-one', []);
    const generator2 = new BootstrapGenerator('app-two', []);

    const files1 = generator1.generateRuntimeFiles();
    const files2 = generator2.generateRuntimeFiles();

    const docker1 = files1.find(f => f.filename === 'docker-compose.test.yml');
    const docker2 = files2.find(f => f.filename === 'docker-compose.test.yml');

    const parsed1 = parseYaml(docker1!.content);
    const parsed2 = parseYaml(docker2!.content);

    const port1 = parsed1.services['app-one-test-db'].ports[0].split(':')[0];
    const port2 = parsed2.services['app-two-test-db'].ports[0].split(':')[0];

    expect(port1).not.toBe(port2);
  });

  it('should include healthcheck configuration', () => {
    const generator = new BootstrapGenerator('test-app', []);
    const files = generator.generateRuntimeFiles();

    const dockerComposeFile = files.find(f => f.filename === 'docker-compose.test.yml');
    const parsed = parseYaml(dockerComposeFile!.content);

    const healthcheck = parsed.services['test-app-test-db'].healthcheck;
    expect(healthcheck).toBeDefined();
    expect(healthcheck.test).toEqual(['CMD-SHELL', 'pg_isready -U test_user -d test_db']);
    expect(healthcheck.interval).toBe('5s');
    expect(healthcheck.timeout).toBe('5s');
    expect(healthcheck.retries).toBe(5);
  });
});
