import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';

describe('generate-app CLI with integration flag', () => {
  const originalArgv = process.argv;

  beforeEach(() => {
    // Reset process.argv for each test
    process.argv = [...originalArgv];
  });

  afterEach(() => {
    process.argv = originalArgv;
    vi.restoreAllMocks();
  });

  it('should accept --with-integration flag', () => {
    const output = execSync(
      'tsx scripts/generate-app.ts test-app --with-integration --dry-run',
      { encoding: 'utf8', cwd: process.cwd() }
    ).trim();

    // Parse JSON output from dry-run mode
    const config = JSON.parse(output);
    expect(config.appName).toBe('test-app');
    expect(config.withIntegration).toBe(true);
  });

  it('should default to no integration tests when flag is omitted', () => {
    const output = execSync(
      'tsx scripts/generate-app.ts test-app --dry-run',
      { encoding: 'utf8', cwd: process.cwd() }
    ).trim();

    // Parse JSON output from dry-run mode
    const config = JSON.parse(output);
    expect(config.appName).toBe('test-app');
    expect(config.withIntegration).toBe(false);
  });

  it('should accept both --with-tests and --with-integration flags together', () => {
    const output = execSync(
      'tsx scripts/generate-app.ts test-app --with-tests --with-integration --dry-run',
      { encoding: 'utf8', cwd: process.cwd() }
    ).trim();

    // Parse JSON output from dry-run mode
    const config = JSON.parse(output);
    expect(config.appName).toBe('test-app');
    expect(config.withTests).toBe(true);
    expect(config.withIntegration).toBe(true);
  });

  it('should show usage message with --with-integration in examples', () => {
    try {
      execSync('tsx scripts/generate-app.ts', { encoding: 'utf8', cwd: process.cwd() });
    } catch (error: any) {
      const output = error.stderr || error.stdout;

      // Usage should document the new flag
      expect(output).toContain('--with-integration');
    }
  });
});
