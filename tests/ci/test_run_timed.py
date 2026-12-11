import os
from pathlib import Path
import subprocess
import tempfile
import unittest

RUNNER = Path(__file__).resolve().parents[2] / 'scripts/ci/run-timed.sh'


class TimedProcessTests(unittest.TestCase):
    def run_stage(self, command, limit='5'):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            log = root / 'logs/stage.log'
            summary = root / 'summary.md'
            result = subprocess.run(
                ['bash', str(RUNNER), 'test stage', limit, str(log), *command],
                env={**os.environ, 'GITHUB_STEP_SUMMARY': str(summary)},
                capture_output=True, text=True, timeout=8,
            )
            return (result, log.read_text() if log.exists() else '',
                    Path(str(log) + '.timing').read_text() if Path(str(log) + '.timing').exists() else '',
                    summary.read_text() if summary.exists() else '')

    def test_success_records_output_and_summary(self):
        result, log, timing, summary = self.run_stage(['bash', '-c', 'echo completed'])
        self.assertEqual(result.returncode, 0)
        self.assertIn('completed', log)
        self.assertIn('exit_code=0', timing)
        self.assertIn('test stage', summary)

    def test_failure_is_not_hidden_by_successful_tee(self):
        result, log, timing, summary = self.run_stage(['bash', '-c', 'echo compiler-failed >&2; exit 42'])
        self.assertEqual(result.returncode, 42)
        self.assertIn('compiler-failed', log)
        self.assertIn('exit_code=42', timing)
        self.assertIn('exit code 42', summary)

    def test_actual_timeout_fails_and_records_diagnostics(self):
        result, log, timing, _ = self.run_stage(['bash', '-c', 'echo started; sleep 30'], limit='1')
        self.assertEqual(result.returncode, 124)
        self.assertIn('started', log)
        self.assertIn('exit_code=124', timing)
        self.assertIn('exceeded', result.stderr)

    def test_missing_executable_is_a_failure(self):
        result, _, timing, _ = self.run_stage(['infovida-command-does-not-exist'])
        self.assertEqual(result.returncode, 127)
        self.assertIn('exit_code=127', timing)

    def test_invalid_timeout_does_not_execute_command(self):
        for invalid in ['0', '-1', 'infinite']:
            with self.subTest(limit=invalid):
                result, log, _, _ = self.run_stage(['bash', '-c', 'echo should-not-run'], limit=invalid)
                self.assertEqual(result.returncode, 2)
                self.assertNotIn('should-not-run', log)
