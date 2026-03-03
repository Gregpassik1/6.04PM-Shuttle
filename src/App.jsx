import { useMemo, useState } from 'react';

const HOURLY_PATTERNS = [
  { hour: '05:00', dayPart: 'Early Morning', baselineDemand: 18 },
  { hour: '06:00', dayPart: 'Morning Commute', baselineDemand: 42 },
  { hour: '07:00', dayPart: 'Morning Commute', baselineDemand: 60 },
  { hour: '08:00', dayPart: 'Morning Commute', baselineDemand: 72 },
  { hour: '09:00', dayPart: 'Morning Commute', baselineDemand: 46 },
  { hour: '10:00', dayPart: 'Midday', baselineDemand: 28 },
  { hour: '11:00', dayPart: 'Midday', baselineDemand: 33 },
  { hour: '12:00', dayPart: 'Midday', baselineDemand: 38 },
  { hour: '13:00', dayPart: 'Midday', baselineDemand: 31 },
  { hour: '14:00', dayPart: 'Midday', baselineDemand: 26 },
  { hour: '15:00', dayPart: 'Evening Commute', baselineDemand: 40 },
  { hour: '16:00', dayPart: 'Evening Commute', baselineDemand: 58 },
  { hour: '17:00', dayPart: 'Evening Commute', baselineDemand: 70 },
  { hour: '18:00', dayPart: 'Evening Commute', baselineDemand: 62 },
  { hour: '19:00', dayPart: 'Late Evening', baselineDemand: 36 },
  { hour: '20:00', dayPart: 'Late Evening', baselineDemand: 24 }
];

const dayPartDefaults = {
  'Early Morning': 1,
  'Morning Commute': 1,
  Midday: 1,
  'Evening Commute': 1,
  'Late Evening': 1
};

const App = () => {
  const [vanCapacity, setVanCapacity] = useState(12);
  const [targetUtilization, setTargetUtilization] = useState(0.82);
  const [dayPartMultipliers, setDayPartMultipliers] = useState(dayPartDefaults);

  const recommendations = useMemo(() => {
    return HOURLY_PATTERNS.map((slot) => {
      const adjustedDemand = Math.round(slot.baselineDemand * dayPartMultipliers[slot.dayPart]);
      const vansNeeded = Math.max(1, Math.ceil(adjustedDemand / Math.max(1, vanCapacity * targetUtilization)));
      const departureInterval = Math.max(8, Math.round(60 / vansNeeded));
      const utilization = adjustedDemand / (vansNeeded * vanCapacity);

      return {
        ...slot,
        adjustedDemand,
        vansNeeded,
        departureInterval,
        utilization
      };
    });
  }, [dayPartMultipliers, targetUtilization, vanCapacity]);

  const totalDemand = recommendations.reduce((sum, item) => sum + item.adjustedDemand, 0);
  const maxVans = Math.max(...recommendations.map((item) => item.vansNeeded));
  const averageUtilization =
    recommendations.reduce((sum, item) => sum + item.utilization, 0) / recommendations.length;

  return (
    <main className="layout">
      <section className="panel controls">
        <h1>Van Shuttle Demand Optimizer</h1>
        <p>
          Configure your operating assumptions and tune day-part demand multipliers to generate an hourly
          shuttle deployment plan.
        </p>

        <div className="field-grid">
          <label>
            Van capacity (seats)
            <input
              type="number"
              min={6}
              max={30}
              value={vanCapacity}
              onChange={(event) => setVanCapacity(Number(event.target.value) || 1)}
            />
          </label>

          <label>
            Target utilization
            <input
              type="number"
              min={0.5}
              max={0.98}
              step={0.01}
              value={targetUtilization}
              onChange={(event) => setTargetUtilization(Number(event.target.value) || 0.8)}
            />
          </label>
        </div>

        <h2>Demand multipliers by time of day</h2>
        <div className="field-grid">
          {Object.keys(dayPartMultipliers).map((dayPart) => (
            <label key={dayPart}>
              {dayPart}
              <input
                type="number"
                min={0.5}
                max={2.5}
                step={0.05}
                value={dayPartMultipliers[dayPart]}
                onChange={(event) =>
                  setDayPartMultipliers((prev) => ({
                    ...prev,
                    [dayPart]: Number(event.target.value) || 1
                  }))
                }
              />
            </label>
          ))}
        </div>

        <div className="summary-cards">
          <article>
            <h3>Total adjusted riders</h3>
            <p>{totalDemand.toLocaleString()}</p>
          </article>
          <article>
            <h3>Peak vans needed</h3>
            <p>{maxVans}</p>
          </article>
          <article>
            <h3>Average utilization</h3>
            <p>{(averageUtilization * 100).toFixed(1)}%</p>
          </article>
        </div>
      </section>

      <section className="panel table-panel">
        <h2>Hourly deployment plan</h2>
        <table>
          <thead>
            <tr>
              <th>Hour</th>
              <th>Time of day</th>
              <th>Rider demand</th>
              <th>Vans</th>
              <th>Depart every</th>
              <th>Utilization</th>
            </tr>
          </thead>
          <tbody>
            {recommendations.map((row) => (
              <tr key={row.hour}>
                <td>{row.hour}</td>
                <td>{row.dayPart}</td>
                <td>{row.adjustedDemand}</td>
                <td>{row.vansNeeded}</td>
                <td>{row.departureInterval} min</td>
                <td>{(row.utilization * 100).toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default App;
