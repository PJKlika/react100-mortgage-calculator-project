import { useState, useMemo } from 'react';
import './App.css';

export default function App() {
  const [balance, setBalance] = useState('');
  const [rate, setRate] = useState('');
  const [term, setTerm] = useState('30');
  const [output, setOutput] = useState('');
  const [schedule, setSchedule] = useState([]);

  const fmt = useMemo(
    () => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
    []
  );

  function mortgage(pInput, rateInput, termInput) {
    const p = Number(pInput);
    const r = Number(rateInput) / 100 / 12;
    const n = Number(termInput) * 12;
    if (!Number.isFinite(p) || !Number.isFinite(r) || !Number.isFinite(n) || p <= 0 || n <= 0) return NaN;
    if (r === 0) return p / n;
    const pow = (1 + r) ** n;
    return p * (r * pow) / (pow - 1);
  }

  function buildSchedule(pInput, rateInput, termInput, monthlyPayment) {
    const rows = [];
    let remaining = Number(pInput);
    const r = Number(rateInput) / 100 / 12;
    const n = Number(termInput) * 12;
    for (let i = 1; i <= n; i++) {
      const interest = r === 0 ? 0 : remaining * r;
      let principal = monthlyPayment - interest;
      if (principal > remaining) principal = remaining;
      const endBalance = remaining - principal;
      rows.push({ month: i, payment: principal + interest, interest, principal, balance: Math.max(0, endBalance) });
      remaining = endBalance;
      if (remaining <= 0.000001) break;
    }
    return rows;
  }

  function handleCalc() {
    const m = mortgage(balance, rate, term);
    if (!Number.isFinite(m)) { setOutput(''); setSchedule([]); return; }
    setOutput(`$${m.toFixed(2)} is your payment`);
    setSchedule(buildSchedule(balance, rate, term, m));
  }

  const totals = useMemo(() => {
    if (!schedule.length) return null;
    const totalPayment = schedule.reduce((s, r) => s + r.payment, 0);
    const totalInterest = schedule.reduce((s, r) => s + r.interest, 0);
    const totalPrincipal = schedule.reduce((s, r) => s + r.principal, 0);
    return { totalPayment, totalInterest, totalPrincipal };
  }, [schedule]);

  return (
    <div className="calculator two-col">
      {/* LEFT */}
      <div className="left">
        <h1>Mortgage Calculator</h1>

        <div className="fields">
          <label htmlFor="balance">Loan Balance</label>
          <input id="balance" type="number" data-testid="balance" value={balance}
                 onChange={(e) => setBalance(e.target.value)} placeholder="e.g. 300000" />

          <label htmlFor="rate">Interest Rate (%)</label>
          <input id="rate" type="number" step="0.01" data-testid="rate" value={rate}
                 onChange={(e) => setRate(e.target.value)} placeholder="e.g. 6.5" />

          <label htmlFor="term">Loan Term (years)</label>
          <select id="term" data-testid="term" value={term} onChange={(e) => setTerm(e.target.value)}>
            <option value="15">15</option>
            <option value="30">30</option>
          </select>

          <button type="button" data-testid="submit" onClick={handleCalc}>Calculate</button>
        </div>

        <div id="output" data-testid="output">{output}</div>

        {totals && (
          <div className="totals">
            <div><strong>Total Principal:</strong> {fmt.format(totals.totalPrincipal)}</div>
            <div><strong>Total Interest:</strong> {fmt.format(totals.totalInterest)}</div>
            <div><strong>Total Paid:</strong> {fmt.format(totals.totalPayment)}</div>
          </div>
        )}
      </div>

      {/* RIGHT */}
      <div className="right">
        <div className="right-scroll">
          <table className="amo-table">
            <thead>
              <tr>
                <th>Month</th><th>Payment</th><th>Interest</th><th>Principal</th><th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {(schedule.length ? schedule : Array.from({ length: 16 }, (_, i) => ({ month: i + 1 }))).map((row, idx) =>
                schedule.length ? (
                  <tr key={row.month}>
                    <td>{row.month}</td>
                    <td>{fmt.format(row.payment)}</td>
                    <td>{fmt.format(row.interest)}</td>
                    <td>{fmt.format(row.principal)}</td>
                    <td>{fmt.format(row.balance)}</td>
                  </tr>
                ) : (
                  <tr className="placeholder" key={`ph-${idx}`}>
                    <td>{row.month}</td><td>—</td><td>—</td><td>—</td><td>—</td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
