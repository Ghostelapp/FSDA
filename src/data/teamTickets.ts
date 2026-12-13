type Pair = [string, string];
export type Ticket = {
  id: string;
  team: string;
  title: Pair;
  brief: Pair;
  source: string;
  line: number;
  comments: Pair[];
  cause: number;
  cases: [string, number][];
  why: Pair;
};
export const tickets: Ticket[] = [
  {
    id: 'SHOP-41',
    team: 'Checkout',
    title: ['Próg darmowej dostawy', 'Free shipping threshold'],
    brief: [
      'Dostawa kosztuje 12 zł. Od 100 zł włącznie ma być darmowa. Klient z koszykiem za dokładnie 100 zł widzi dopłatę.',
      'Delivery costs 12 PLN and is free from 100 PLN inclusive. A shopper spending exactly 100 still sees a fee.',
    ],
    source: `function check(amount) {
  const fee = 12;
  if (amount > 100) {
    return 0;
  }
  return fee;
}`,
    line: 3,
    cause: 1,
    comments: [
      ['Stała fee powinna być zmienną let.', 'fee should be declared with let.'],
      ['Warunek pomija kwotę równą progowi.', 'The comparison excludes the exact threshold.'],
      ['Brakuje zaokrąglenia do pełnych złotych.', 'The amount needs rounding.'],
    ],
    cases: [
      ['100', 0],
      ['99.99', 12],
      ['101', 0],
      ['0', 12],
    ],
    why: [
      'Wartość graniczna musi należeć do darmowego przedziału. Sprawdź też kwotę o grosz niższą.',
      'Include the exact boundary in the free tier. Check one cent below too.',
    ],
  },
  {
    id: 'OPS-16',
    team: 'Inventory',
    title: ['Brakujący magazyn', 'Missing warehouse'],
    brief: [
      'Każda liczba oznacza stan jednego magazynu. Raport ma sumować wszystkie magazyny, również gdy jest tylko jeden.',
      'Each number is one stock count. Sum all warehouses, even when there is just one.',
    ],
    source: `function check(stock) {
  let total = 0;
  for (let i = 1; i < stock.length; i++) {
    total += stock[i];
  }
  return total;
}`,
    line: 3,
    cause: 0,
    comments: [
      ['Pętla omija pierwszy magazyn.', 'The loop skips the first warehouse.'],
      ['Należy dodać długość listy do wyniku.', 'Add the list length to the result.'],
      ['Przed sumowaniem trzeba sortować.', 'Sort before summing.'],
    ],
    cases: [
      ['[8]', 8],
      ['[]', 0],
      ['[3,0,9]', 12],
      ['[5,5]', 10],
    ],
    why: [
      'Indeksy zaczynają się od zera. Dla jednego magazynu to jedyny prawidłowy indeks.',
      'Indexes start at zero. With one warehouse, zero is the only valid index.',
    ],
  },
  {
    id: 'DATA-27',
    team: 'Analytics',
    title: ['Czas odpowiedzi', 'Response time'],
    brief: [
      'Oblicz średnią czasów odpowiedzi w ms. Brak pomiarów oznacza wynik 0. Nie zaokrąglaj.',
      'Compute mean response time in ms. Return 0 if there are no samples. Do not round.',
    ],
    source: `function check(times) {
  if (times.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < times.length; i++) {
    sum += times[i];
  }
  return sum / 2;
}`,
    line: 7,
    cause: 2,
    comments: [
      ['Wystarczy użyć największego pomiaru.', 'Use the highest value.'],
      ['Pusta lista powinna zwrócić 1.', 'An empty list should return 1.'],
      ['Dzielnik zakłada zawsze dwa pomiary.', 'The divisor assumes exactly two samples.'],
    ],
    cases: [
      ['[10,20,30]', 20],
      ['[]', 0],
      ['[9]', 9],
      ['[2,3]', 2.5],
    ],
    why: [
      'Średnia wymaga liczby rzeczywistych pomiarów. Test z dwoma pomiarami maskuje usterkę.',
      'Use the actual sample count. A two-sample test masks this bug.',
    ],
  },
  {
    id: 'APP-52',
    team: 'Search',
    title: ['Strony wyników', 'Result pages'],
    brief: [
      'Pierwsza strona ma numer 1. Funkcja ma zwracać liczbę rekordów do pominięcia przed pobraniem strony.',
      'Pages start at 1. Return the number of records to skip before fetching the page.',
    ],
    source: `function check(page, size) {
  const previous = page;
  const offset = previous * size;
  return offset;
}`,
    line: 2,
    cause: 1,
    comments: [
      ['Rozmiar strony należy podwoić.', 'Double the page size.'],
      ['Do poprzednich stron wliczono bieżącą.', 'The current page is included in previous pages.'],
      ['Trzeba zwrócić liczbę stron.', 'Return the page count.'],
    ],
    cases: [
      ['1, 20', 0],
      ['3, 10', 20],
      ['2, 1', 1],
      ['5, 7', 28],
    ],
    why: [
      'Na pierwszej stronie niczego nie pomijamy. Na kolejnych pomijamy tylko pełne poprzednie strony.',
      'Page one skips nothing. Only skip complete earlier pages.',
    ],
  },
  {
    id: 'BILL-09',
    team: 'Billing',
    title: ['Koszt zamówienia', 'Order total'],
    brief: [
      'Ceny podano w groszach. Każda pozycja ma własną liczbę sztuk. Obie tablice mają tę samą długość.',
      'Prices are in cents. Each item has its own quantity. Both arrays have equal length.',
    ],
    source: `function check(prices, units) {
  let cost = 0;
  for (let i = 0; i < prices.length; i++) {
    cost += prices[i] * units[0];
  }
  return cost;
}`,
    line: 4,
    cause: 2,
    comments: [
      ['Każda cena jest już w złotych.', 'Prices are already in whole currency units.'],
      ['Pętla wykonuje się o raz za dużo.', 'The loop runs once too often.'],
      ['Każda pozycja dostaje ilość pierwszej.', 'Every item uses the first quantity.'],
    ],
    cases: [
      ['[100,200], [2,3]', 800],
      ['[], []', 0],
      ['[50], [0]', 0],
      ['[30,25,40], [0,2,1]', 90],
    ],
    why: [
      'Cena i ilość muszą pochodzić z tej samej pozycji. Różne ilości ujawniają błąd.',
      'Read price and quantity at the same index. Different quantities expose the defect.',
    ],
  },
  {
    id: 'QA-38',
    team: 'Monitoring',
    title: ['Szczyt obciążenia', 'Peak load'],
    brief: [
      'Zwróć największą nieujemną liczbę aktywnych sesji z całego dnia. Dla pustej listy zwróć 0.',
      'Return the highest nonnegative session count of the day. Return 0 for an empty list.',
    ],
    source: `function check(counts) {
  let peak = 0;
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] < peak) {
      peak = counts[i];
    }
  }
  return peak;
}`,
    line: 4,
    cause: 0,
    comments: [
      ['Porównanie wybiera mniejsze pomiary.', 'The comparison selects lower readings.'],
      ['Sesje trzeba sumować.', 'Add the session counts.'],
      ['Ostatni pomiar jest zawsze szczytem.', 'The last reading is always the peak.'],
    ],
    cases: [
      ['[2,9,4]', 9],
      ['[0]', 0],
      ['[]', 0],
      ['[7,1]', 7],
    ],
    why: [
      'Zachowuj największy dotychczasowy wynik. Szczyt może wystąpić w dowolnym miejscu.',
      'Keep the largest value seen so far. The peak can appear anywhere.',
    ],
  },
];
