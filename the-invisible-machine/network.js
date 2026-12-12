class SupplyNetwork {
  constructor() {
    this.day = 0;
    this.sales = 0;
    this.missed = 0;
    this.sold = 0;
    this.firstMiss = null;
    this.recovered = null;
    this.forecast = 10;
    this.offline = new Set();
    this.stock = {wire:20, shell:20, assembly:20, dock:20, shop:20};
    this.produced = {wire:0, shell:0};
    this.flow = {};
  }

  advance(demand, visibility) {
    this.day++;
    const available = name => !this.offline.has(name);
    const stock = this.stock;
    const target = Math.min(30, Math.round(2 * this.forecast));
    const transfer = (from, to) => {
      const amount = available(from) && available(to)
        ? Math.min(14, stock[from], Math.max(0, target - stock[to])) : 0;
      stock[from] -= amount;
      stock[to] += amount;
      return amount;
    };
    this.sold = available('shop') ? Math.min(stock.shop, demand) : 0;
    stock.shop -= this.sold;
    this.sales += this.sold;
    this.missed += demand - this.sold;
    if (this.sold < demand) this.firstMiss ??= this.day;
    else if (this.firstMiss) this.recovered ??= this.day;
    this.flow.shop = transfer('dock', 'shop');
    this.flow.dock = transfer('assembly', 'dock');
    const assembled = available('grid') && available('assembly')
      ? Math.min(14, stock.wire, stock.shell, Math.max(0, target - stock.assembly)) : 0;
    this.flow.assembly = assembled;
    stock.assembly += assembled;
    for (const part of ['wire','shell']) {
      stock[part] -= assembled;
      this.flow[part] = available('grid') && available(part) ? Math.min(14, Math.max(0, target - stock[part])) : 0;
      this.produced[part] += this.flow[part];
      stock[part] += this.flow[part];
    }
    this.flow.grid = assembled + this.flow.wire + this.flow.shell;
    const signal = this.sold + (demand - this.sold) * visibility / 100;
    this.forecast += .3 * (signal - this.forecast);
  }
}
