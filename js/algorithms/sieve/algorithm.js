export function createSteps({ limit }) {
  const n = Math.max(10, Math.min(120, Number(limit) || 50));
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;
  const crossedBy = new Array(n + 1).fill(null);
  const primes = [];
  const steps = [];
  let p = null;
  let m = null;
  let crossed = 0;

  function snapshot(phase, details = {}) {
    steps.push({
      phase,
      limit: n,
      isPrime: [...isPrime],
      crossedBy: [...crossedBy],
      primes: [...primes],
      p,
      m,
      crossed,
      ...details
    });
  }

  snapshot("init", {
    text: `Выписываем все числа от 2 до ${n} и считаем их кандидатами в простые. 0 и 1 простыми не являются.`,
    code: `isPrime[2..${n}] = true`
  });

  for (p = 2; p * p <= n; p += 1) {
    m = null;
    if (!isPrime[p]) {
      snapshot("skip", {
        text: `${p} уже вычеркнуто числом ${crossedBy[p]}. Все его кратные тоже кратны ${crossedBy[p]} и уже вычеркнуты — пропускаем.`,
        code: `!isPrime[${p}] → continue`
      });
      continue;
    }

    primes.push(p);
    snapshot("prime", {
      text: `${p} не вычеркнуто — значит, это простое число. Начинаем вычёркивать его кратные с ${p}² = ${p * p}: меньшие кратные уже вычеркнуты меньшими простыми.`,
      code: `${p} * ${p} = ${p * p} <= ${n}`
    });

    for (m = p * p; m <= n; m += p) {
      if (isPrime[m]) {
        isPrime[m] = false;
        crossedBy[m] = p;
        crossed += 1;
        snapshot("mark", {
          text: `${m} = ${p} × ${m / p} — составное. Вычёркиваем.`,
          code: `isPrime[${m}] = false`
        });
      } else {
        snapshot("mark", {
          text: `${m} = ${p} × ${m / p} уже вычеркнуто ранее числом ${crossedBy[m]}. Повторная пометка ничего не меняет.`,
          code: `isPrime[${m}] = false  // уже false`
        });
      }
    }
  }

  const stopAt = p;
  p = null;
  m = null;
  snapshot("stop", {
    text: `${stopAt}² = ${stopAt * stopAt} > ${n}. У любого составного числа до ${n} есть делитель не больше √${n}, поэтому все оставшиеся числа — простые.`,
    code: `${stopAt} * ${stopAt} = ${stopAt * stopAt} > ${n}`
  });

  for (let i = 2; i <= n; i += 1) {
    if (isPrime[i] && !primes.includes(i)) primes.push(i);
  }
  primes.sort((a, b) => a - b);

  snapshot("done", {
    text: `Готово: найдено ${primes.length} простых чисел от 2 до ${n}. Вычеркнуто ${crossed} составных.`,
    code: `return [${primes.length} простых]`
  });

  return steps;
}
