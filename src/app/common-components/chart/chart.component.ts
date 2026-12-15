import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import {
  ChartConfiguration,
  ChartOptions,
  ChartType,
  ChartData
} from 'chart.js';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.css']
})
export class ChartComponent implements OnChanges {
  @Input() chartType: ChartType = 'bar';
  @Input() chartLabels: string[] = [];
  @Input() chartData: ChartData<ChartType> = { labels: [], datasets: [] };

  chartOptions: ChartOptions<ChartType> = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
    },
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['chartType'] && !changes['chartType'].isFirstChange()) {
      this.updateChart();
    }
  }

  private updateChart(): void {
    // Handle any necessary updates when chart type changes
    this.chartData = { ...this.chartData };
  }
}
