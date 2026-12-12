const models = [
  {
    chapter: 1, title: 'The boil', axis: 'seconds', series: ['Water °C', 'Room °C'],
    controls: [['Water · g', 100, 1500, 500, 50], ['Power · W', 500, 3000, 2000, 100], ['Heat loss · W/K', 0, 10, 3, .5]],
    prompt: 'Can a heater stay on forever and never boil the water? Try 500 W with 10 W/K of heat loss.',
    method: 'Well mixed water, 4,184 J/kg/K; constant power minus heat loss proportional to temperature above 20 °C. Exact exponential solution to 100 °C, then heater off and free cooling. No vessel heat capacity or evaporation.',
    run(grams, power, loss) {
      const capacity = grams * 4.184;
      const boil = !loss ? 80 * capacity / power : power <= 80 * loss ? Infinity : -capacity / loss * Math.log1p(-80 * loss / power);
      const span = Number.isFinite(boil) ? Math.ceil(boil * 1.3) : 1200;
      function at(time) {
        const rise = time >= boil ? 80 * Math.exp(-loss * (time - boil) / capacity) : loss ? -power / loss * Math.expm1(-loss * time / capacity) : power * time / capacity;
        return [time, Number.isFinite(boil) ? 20 + rise : Math.min(100-1e-12,20+rise), 20];
      }
      return { boil, at, result: Number.isFinite(boil) ? `${boil.toFixed(1)} s to boil · ${(power * boil / 1000).toFixed(1)} kJ drawn` :
        power === 80*loss ? 'No boil · approaches 100 °C from below' : 'No boil · limiting temperature ' + (20 + power / loss).toFixed(1) + ' °C',
        rows: samples(241, index => {
          const time = index === Math.round(boil / span * 240) ? boil : span * index / 240;
          return at(time);
        }) };
    }
  },
  {
    chapter: 3, title: 'Borrowed motion', axis: 'seconds', series: ['Frequency · Hz', 'Nominal · Hz'],
    controls: [['New load · MW', 0, 2000, 2000, 100], ['Inertia · GW s', 80, 300, 160, 10], ['Response lag · s', .2, 4, 1, .2]],
    prompt: 'Halve the stored kinetic energy. Can a faster response undo the initial slope?',
    method: 'Illustrative single grid, initially balanced. At 2 s a load arrives. Linearised swing equation df/dt = 50 × net GW / (2 × inertia). Response tracks 4 GW per Hz of shortfall with a first-order lag. Midpoint steps of 1 ms, plotted every 50 ms. The minimum includes intermediate steps. No secondary control, saturation, protection or network constraints; large excursions are not predictions.',
    run(load, inertia, lag) {
      let frequency = 50, supply = 0, minimum = 50;
      const gain = 50/(2*inertia);
      const rows = samples(401, index => {
        const point = [index / 20, frequency, 50];
        const demand = index >= 40 ? load/1000 : 0;
        for (let step = 0; index < 400 && step < 50; step++) {
          const halfHz = frequency + .0005*gain*(supply-demand);
          const halfSupply = supply + .0005*(4*(50-frequency)-supply)/lag;
          frequency += .001*gain*(halfSupply-demand);
          supply += .001*(4*(50-halfHz)-halfSupply)/lag;
          minimum = Math.min(minimum,frequency);
        }
        return point;
      });
      const digits = Math.abs(minimum-49.8)<.0005 ? 5 : 3;
      return { rows, minimum, result: `${minimum.toFixed(digits)} Hz minimum · ${(50 - load / 4000).toFixed(3)} Hz equilibrium` };
    }
  },
  {
    chapter: 6, title: 'The worn gauge', axis: 'pairs', series: ['Bad fits %', 'False passes %', 'Escaped bad fits %'],
    controls: [['Nominal gap · µm', 0, 100, 60], ['Tolerance ± µm', 1, 80, 25], ['Hole undersize drift · µm', 0, 100, 20], ['Plug wear · µm', 0, 100, 0]],
    prompt: 'Wear the test plug down by 20 µm. How many undersized holes pass inspection? Do all of them jam?',
    method: '2,000 pairs, uniform independent diameter errors within ± tolerance before hole drift. A test plug checks the lower hole limit, reduced by its wear. A false pass means an undersized hole accepted. Bad fit means non-positive clearance, regardless of inspection. Escaped bad fits pass inspection and jam. All percentages are cumulative shares of all pairs. Same random draws every time. No upper clearance limit or thermal expansion.',
    run(gap, tolerance, drift, wear) {
      const random = generator();
      let jams = 0, falsePasses = 0, escapes = 0;
      const rows = samples(200, index => {
        for (let pair = 0; pair < 10; pair++) {
          const hole = (2*random()-1)*tolerance - drift;
          const pin = (2*random()-1)*tolerance;
          const passed = hole >= -tolerance-wear;
          if (passed && hole < -tolerance) falsePasses++;
          if (gap + hole <= pin) {
            jams++;
            if (passed) escapes++;
          }
        }
        return [(index+1)*10, ...[jams,falsePasses,escapes].map(count=>count*10/(index+1))];
      });
      return { rows, jams, falsePasses, escapes, result: `${falsePasses} false passes · ${escapes} jams escaped · theoretical worst gap ${gap - drift - 2*tolerance} µm` };
    }
  },
  {
    chapter: 10, title: 'The missing receipt', axis: 'orders', series: ['Booked', 'Requested', 'Confirmed'],
    controls: [['Lost replies · %', 0, 100, 30, 5], ['Retry limit', 0, 5, 2], ['Reuse order ID · 0/1', 0, 1, 0]],
    prompt: 'The factory books every request, but some replies go missing. Retry more often. Then give each order a stable identity.',
    method: '100 distinct purchases. Each attempt reaches the factory, but its reply independently goes missing with the chosen probability. With reuse enabled the factory atomically stores a unique key with the booking and replays the result on duplicates. Application-level retries, not TCP packets.',
    run(loss, retries, reuse) {
      const random = generator();
      let booked = 0, confirmed = 0;
      const rows = samples(100, index => {
        let received = false;
        for (let attempt = 0; attempt <= 5; attempt++) {
          const delivered = random() >= loss / 100;
          if (received || attempt > retries) continue;
          if (!reuse || !attempt) booked++;
          if (delivered) {
            confirmed++;
            received = true;
          }
        }
        return [index + 1, booked, index + 1, confirmed];
      });
      return { rows, result: `${booked - 100} extra bookings · ${100 - confirmed} buyers still waiting` };
    }
  },
  {
    chapter: 11, title: 'The echo', axis: 'days', series: ['Orders', 'Demand', 'Net stock'],
    controls: [['Transit · days', 1, 8, 3], ['Correction · %', 0, 100, 70, 5], ['Count inbound · %', 0, 100, 0, 5], ['Annual rate · %', 0, 20, 6]],
    prompt: 'The same five-day rush every time. Count all the goods in transit. Does the factory still see a boom and bust?',
    method: 'Start with 30 units and 10 due each day. Receive, subtract demand (negative stock means backlog), then order 10 plus a fraction of the gap to target, including the chosen share of inbound deviations from normal. Round to the nearest unit, halves up, with a minimum order of zero. Supply is unlimited. Interest on £100 per unit in transit uses actual/365 and has no effect on orders.',
    run(days, correction, visibility, rate) {
      let stock = 30, cost = 0;
      const road = Array(days).fill(10);
      const rows = samples(50, day => {
        const demand = day >= 5 && day < 10 ? 14 : 10;
        stock += road.shift() - demand;
        const inbound = road.reduce((sum, count) => sum + count - 10, 0);
        const order = Math.max(0, Math.round(10 + correction / 100 * (30 - stock - visibility / 100 * inbound)));
        road.push(order);
        cost += road.reduce((sum, count) => sum + count, 0) * rate / 365;
        return [day+1, order, demand, stock];
      });
      return { rows, result: `${Math.max(...rows.map(row => row[1]))} peak order · £${cost.toFixed(2)} transit interest` };
    }
  },
  {
    chapter: 13, title: 'Shared error', axis: 'shops', series: ['Simulated total σ', 'Theory σ', 'Independent σ'],
    controls: [['Shared variance · %', 0, 100, 60, 5], ['Error σ per shop', 1, 30, 10], ['Spare kettles', 0, 3000, 100, 10]],
    prompt: 'You run the warehouse. Would 100 spares cover the same number of mornings at 0% and 100% shared variance? Pin one run and compare.',
    method: '1,000 trials. Each error combines a shared and a private independent random sign with weights √ρ and √(1−ρ). Theoretical standard deviation is σ√(n + ρn(n−1)) by summing variances and pair covariances. Error means forecast minus demand. Each morning the warehouse can pool stock across shops. A shortage occurs when total demand exceeds the total forecast plus the reserve. Stock resets overnight. Illustrative, not a measured AI effect.',
    run(share, sigma, reserve=100) {
      const random = generator();
      const sign = () => random() < .5 ? -1 : 1;
      const common = samples(1000, sign), totals = common.map(() => 0), rho = share / 100;
      const trials = samples(1000, () => []);
      const shortages=[];
      const rows = samples(100, index => {
        let sum = 0, squared = 0;
        const count = index + 1;
        common.forEach((factor, trial) => {
          const error = sigma * (Math.sqrt(rho) * factor + Math.sqrt(1 - rho) * sign());
          trials[trial].push(error);
          totals[trial] += error;
          sum += totals[trial];
          squared += totals[trial] ** 2;
        });
        // Ignore floating-point noise when the reserve covers the error exactly.
        shortages.push(totals.filter(error=>error < -reserve-1e-9).length);
        return [count, Math.sqrt(squared / 1000 - (sum / 1000) ** 2), sigma * Math.sqrt(count * (1 + rho * index)), sigma * Math.sqrt(count)];
      });
      return { rows, trials, shortages, result: `100 shops · short on ${shortages.at(-1)} of 1,000 mornings · theory σ ${rows.at(-1)[2].toFixed(1)} · simulated σ ${rows.at(-1)[1].toFixed(1)} kettles` };
    }
  },
  {
    chapter: 14, title: 'Invisible customers', axis: 'days', series: ['Forecast', 'True demand', 'Sales'],
    controls: [['Initial forecast', 1, 30, 6], ['Misses recorded · %', 0, 100, 0, 10], ['Learning rate · %', 0, 100, 40, 5], ['Start recording · day', 1, 40, 1]],
    prompt: 'Can faster learning fix missing measurements? Record every miss from day 11. When will more kettles arrive?',
    method: 'Each morning stock resets to the nearest whole forecast, rounding exact halves up before display rounding. Demand rises from 12 to 22 on day 11. At close the target equals sales plus the chosen fraction of misses, zero before recording starts. Tomorrow’s forecast moves the learning percentage of the way to this target. No substitution or carry-over. To repeat the film, choose 6, 100%, 40% and day 11.',
    run(forecast, observed, learning, start=1) {
      let lost = 0;
      const inventory = [];
      // Two integer percentages per day. Keep fractions exact for the stock decision.
      let numerator = BigInt(forecast), denominator = 1n;
      const rows = samples(40, day => {
        const demand = day < 10 ? 12 : 22;
        const stock = Number((2n*numerator + denominator) / (2n*denominator));
        // The denominator is 10^(4 × day). Export the exact decimal before rounding.
        const digits = numerator.toString().padStart(4*day+1,'0');
        const decimal = day ? digits.slice(0,-4*day)+'.'+digits.slice(-4*day) : digits;
        inventory.push([stock,decimal]);
        const sales = Math.min(demand, stock);
        lost += demand - sales;
        const point = [day+1, Number(numerator)/Number(denominator), demand, sales];
        const signal = 100*sales + (day+1>=start ? observed : 0)*(demand-sales);
        numerator = numerator*BigInt(100*(100-learning)) + denominator*BigInt(learning*signal);
        denominator *= 10000n;
        return point;
      });
      return { rows, lost, inventory, result: `${lost} customers turned away in 40 days` };
    }
  }
];

function samples(count, compute) {
  return Array.from({length: count}, (_, index) => compute(index));
}

function generator() {
  let seed = 614;
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
