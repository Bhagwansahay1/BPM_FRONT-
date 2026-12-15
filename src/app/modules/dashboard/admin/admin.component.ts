import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router, ActivatedRoute } from '@angular/router'
import { MatFormFieldModule } from '@angular/material/form-field'
import { FormControl } from '@angular/forms'
import { CommonModule } from '@angular/common'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'
import { MatTableModule } from '@angular/material/table'
import { MatChipsModule } from '@angular/material/chips'
import { MatButtonModule } from '@angular/material/button'
import { BaseChartDirective } from 'ng2-charts'
import { ChartData, ChartOptions } from 'chart.js'
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js'
import moment from 'moment'
declare var $: any

Chart.register(...registerables)

interface BusinessFigures {
  totalSales: number
  salesGrowth: number
  activePolicies: number
  policyGrowth: number
  monthlyPremiums: number
  premiumGrowth: number
}

interface PolicyKPI {
  type: string
  count: number
  growth: number
  revenue: number
}

interface LeadMetric {
  period: string
  quotes: number
  leads: number
  conversions: number
  conversionRate: number
}

interface TopAgent {
  name: string
  sales: number
  percentage: number
}

interface SupportTicket {
  id: string
  type: string
  customer: string
  customerEmail: string
  status: string
  priority: string
  created: Date
}

interface ClaimsTimeline {
  title: string
  description: string
  status: string
  icon: string
  count: number
  percentage: number
  lastUpdated: Date
}

interface EndorsementBreakdown {
  type: string
  description: string
  icon: string
  raised: number
  inProgress: number
  settled: number
  rejected: number
  raisedPercentage: number
  progressPercentage: number
  settledPercentage: number
  rejectedPercentage: number
}
interface EndorsementItem {
  type: string
  description: string
  raised: number
  inProgress: number
  settled: number
  rejected: number
  raisedPercentage: number
  progressPercentage: number
  settledPercentage: number
  rejectedPercentage: number
  icon: string
}

interface PartnerAcquisitionRace {
  teamName: string
  acquisitions: number
  percentage: number
  rank: number
}

interface BattleLeaderboard {
  name: string
  achievement: string
  score: string
}

interface BattleMetric {
  label: string
  value: string
  change: number
}

interface AIInsights {
  revenueForecast: number
  growthProbability: number
  churnAlerts: number
  highValueCustomers: number
  newSegments: number
}
interface Performer {
  name: string
  displayValue: number
  percentage: number
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent {
  dataAr: any = []
  loginType: any = 0
  posId: any = ''
  status: any = ''
  webUrl: any = ''
  host: any
  leadCount: any
  bookedLeadCount: any
  customerCount: any
  salesCount: any
  leadFilter: any = 'daily'
  bookedLeadFilter: any = 'daily'
  customerFilter: any = 'daily'
  salesFilter: any = 'daily'
  monthlySalesChartData: any
  bar: boolean = false
  filterValue: any = 'daily'
  dateRange = { start: null, end: null }
  // 24
  isDarkMode = false
  selectedFilter: string = 'Year'
  policyKPIs: any[] = []
  totals: any = {}
  policyTrendData: any
  netPremiumMultiAxisData: any
  dashboardService: any
  policyTrendOptions: ChartConfiguration['options']
  netPremiumMultiAxisOptions: ChartConfiguration['options']
  endorsementsBreakdown: EndorsementBreakdown[] = []
  claimsTimeline: ClaimsTimeline[] = []
  performingFilter: 'netPremium' | 'policyCount' = 'netPremium'
  topAgents: Performer[] = []
  topEmployees: Performer[] = []
  employeeData: any
  channelPartnerData: any
  MASTER_ENDORSEMENTS = [
    'Hypothication Endorsement',
    'Address Endorsement',
    'Nominee Endorsement',
    'Name Endorsement',
    'CC Endorsement',
    'Chassis and Engine Number Endorsement',
    'RTO Endorsement',
    'IDV Endorsement',
    'Mobile Number Endorsement',
    'Salutation Endorsement',
    'Make Model Endorsement',
    'Manufacturing Year Endorsement',
    'Name Transfer'
  ]

  kpis: any = [
    { title: 'Policies Today', value: 42 },
    { title: 'Policies This Month', value: 1_230 },
    { title: 'Policies This Year', value: 14_560 },
    { title: 'Net Premium (Month)', value: '₹ 3,24,560' }
  ]

  products: any = [
    { name: 'Two Wheeler', premium: '₹ 40,000' },
    { name: 'Private Car', premium: '₹ 1,20,000' },
    { name: 'GCV', premium: '₹ 20,000' },
    { name: 'MISCD', premium: '₹ 10,500' },
    { name: 'Health', premium: '₹ 90,000' },
    { name: 'Non-motor', premium: '₹ 15,000' },
    { name: 'Travel', premium: '₹ 5,000' },
    { name: 'PA', premium: '₹ 24,000' },
    { name: 'PCV', premium: '₹ 30,000' }
  ]

  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        label: 'Four Wheeler',
        data: [],
        backgroundColor: ['#fe9c00'],
        borderColor: ['#fe9c00'],
        borderWidth: 0,
        borderRadius: 5
      },
      {
        label: 'Two Wheeler',
        data: [],
        backgroundColor: ['#3e88ee'],
        borderColor: ['#3e88ee'],
        borderWidth: 0,
        borderRadius: 5
      }
    ]
  }

  // Line Chart Data
  lineChartData: ChartData<'line'> = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Website Visitors',
        data: [120, 150, 130, 140],
        borderColor: 'rgba(75, 192, 192, 1)',
        fill: false
      }
    ]
  }
  // Pie Chart Data
  pieChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [
      {
        label: 'Revenue Distribution',
        data: [300, 500, 200],
        backgroundColor: ['#3e88ee', '#8dc346', '#fe9c00'],
        borderWidth: 0,
        borderRadius: 5
      }
    ]
  }
  // Business Figures
  businessFigures: BusinessFigures = {
    totalSales: 2450000,
    salesGrowth: 12.5,
    activePolicies: 15847,
    policyGrowth: 8.3,
    monthlyPremiums: 890000,
    premiumGrowth: 15.7
  }
  // Lead Metrics
  leadMetrics: LeadMetric[] = [
    {
      period: 'Today',
      quotes: 45,
      leads: 32,
      conversions: 12,
      conversionRate: 26.7
    },
    {
      period: 'This Month',
      quotes: 1250,
      leads: 890,
      conversions: 320,
      conversionRate: 25.6
    },
    {
      period: 'This Quarter',
      quotes: 3890,
      leads: 2456,
      conversions: 892,
      conversionRate: 22.9
    }
  ]
  // Lead Funnel Multi-Axis Data
  leadFunnelMultiAxisData: ChartConfiguration['data'] = {
    labels: ['Generated', 'In-Progress', 'Converted', 'Lost'],
    datasets: [
      {
        label: 'Lead Count',
        data: [1500, 890, 320, 570],
        backgroundColor: this.themeColors.primary,
        borderColor: this.themeColors.primary,
        borderWidth: 2,
        yAxisID: 'y'
      },
      {
        label: 'Value (₹ Lakhs)',
        data: [75, 45, 32, 28],
        backgroundColor: this.themeColors.success,
        borderColor: this.themeColors.success,
        borderWidth: 2,
        yAxisID: 'y1'
      }
    ]
  }

  leadFunnelMultiAxisOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: this.themeColors.textPrimary,
          font: { size: 11 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: this.themeColors.textSecondary },
        grid: { color: this.themeColors.gridColor }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return value + ' Leads'
          }
        },
        grid: { color: this.themeColors.gridColor },
        title: {
          display: true,
          text: 'Lead Count',
          color: this.themeColors.textSecondary
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return '₹' + value + 'L'
          }
        },
        grid: {
          drawOnChartArea: false
        },
        title: {
          display: true,
          text: 'Value (₹ Lakhs)',
          color: this.themeColors.textSecondary
        }
      }
    }
  }

  // Renewal Pipeline Multi-Axis Data
  renewalPipelineMultiAxisData: ChartConfiguration['data'] = {
    labels: ['Upcoming', 'In-Progress', 'Converted', 'Lost'],
    datasets: [
      {
        label: 'Renewal Count',
        data: [850, 520, 380, 140],
        backgroundColor: this.themeColors.info,
        borderColor: this.themeColors.info,
        borderWidth: 2,
        yAxisID: 'y'
      },
      {
        label: 'Premium Value (₹ Lakhs)',
        data: [42, 26, 38, 14],
        backgroundColor: this.themeColors.warning,
        borderColor: this.themeColors.warning,
        borderWidth: 2,
        yAxisID: 'y1'
      }
    ]
  }

  renewalPipelineMultiAxisOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: this.themeColors.textPrimary,
          font: { size: 11 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: this.themeColors.textSecondary },
        grid: { color: this.themeColors.gridColor }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return value + ' Renewals'
          }
        },
        grid: { color: this.themeColors.gridColor },
        title: {
          display: true,
          text: 'Renewal Count',
          color: this.themeColors.textSecondary
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return '₹' + value + 'L'
          }
        },
        grid: {
          drawOnChartArea: false
        },
        title: {
          display: true,
          text: 'Premium Value (₹ Lakhs)',
          color: this.themeColors.textSecondary
        }
      }
    }
  }

  // Offline vs Digital Quotes
  quotesComparisonData: ChartConfiguration['data'] = {
    labels: ['Offline Quotes', 'Digital Quotes'],
    datasets: [
      {
        data: [65, 35],
        backgroundColor: [this.themeColors.warning, this.themeColors.info],
        borderColor: [this.themeColors.warning, this.themeColors.info],
        borderWidth: 2
      }
    ]
  }

  quotesComparisonOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: this.themeColors.textPrimary,
          font: { size: 12 }
        }
      }
    }
  }

  // Channel Partner Stats Data
  // channelPartnerData: ChartConfiguration['data'] = {
  //   labels: ['Active Partners', 'Inactive Partners', 'NOC Released'],
  //   datasets: [
  //     {
  //       data: [68, 22, 10],
  //       backgroundColor: [
  //         this.themeColors.success,
  //         this.themeColors.warning,
  //         this.themeColors.danger
  //       ],
  //       borderColor: [
  //         this.themeColors.success,
  //         this.themeColors.warning,
  //         this.themeColors.danger
  //       ],
  //       borderWidth: 2
  //     }
  //   ]
  // }

  channelPartnerOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: this.themeColors.textPrimary,
          font: { size: 12 }
        }
      }
    }
  }

  // Team Performance Multi-Axis Comparison
  teamComparisonMultiAxisData: ChartConfiguration['data'] = {
    labels: [
      'Team Alpha',
      'Team Beta',
      'Team Gamma',
      'Team Delta',
      'Team Epsilon'
    ],
    datasets: [
      {
        label: 'Policies Sold',
        data: [450, 380, 420, 350, 290],
        backgroundColor: this.themeColors.primary,
        borderColor: this.themeColors.primary,
        borderWidth: 2,
        yAxisID: 'y'
      },
      {
        label: 'Premium Collected (₹ Lakhs)',
        data: [280, 245, 265, 220, 185],
        backgroundColor: this.themeColors.info,
        borderColor: this.themeColors.info,
        borderWidth: 2,
        yAxisID: 'y1'
      }
    ]
  }

  teamComparisonMultiAxisOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: this.themeColors.textPrimary,
          font: { size: 12 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: this.themeColors.textSecondary },
        grid: { color: this.themeColors.gridColor }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return value + ' Policies'
          }
        },
        grid: { color: this.themeColors.gridColor },
        title: {
          display: true,
          text: 'Policies Sold',
          color: this.themeColors.textSecondary
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return '₹' + value + 'L'
          }
        },
        grid: {
          drawOnChartArea: false
        },
        title: {
          display: true,
          text: 'Premium (₹ Lakhs)',
          color: this.themeColors.textSecondary
        }
      }
    }
  }

  // Earnings Breakdown Multi-Axis (Stacked Bar)
  earningsBreakdownMultiAxisData: ChartConfiguration['data'] = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Commission',
        data: [180, 220, 245, 280],
        backgroundColor: this.themeColors.primary,
        borderColor: this.themeColors.primary,
        borderWidth: 1,
        yAxisID: 'y'
      },
      {
        label: 'Service Charges',
        data: [45, 55, 62, 70],
        backgroundColor: this.themeColors.info,
        borderColor: this.themeColors.info,
        borderWidth: 1,
        yAxisID: 'y'
      },
      {
        label: 'Growth Rate (%)',
        data: [12, 15, 18, 22],
        backgroundColor: this.themeColors.success,
        borderColor: this.themeColors.success,
        borderWidth: 2,
        type: 'line',
        yAxisID: 'y1'
      }
    ]
  }

  earningsBreakdownMultiAxisOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    scales: {
      x: {
        stacked: true,
        ticks: { color: this.themeColors.textSecondary },
        grid: { color: this.themeColors.gridColor }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        stacked: true,
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return '₹' + value + 'L'
          }
        },
        grid: { color: this.themeColors.gridColor },
        title: {
          display: true,
          text: 'Revenue (₹ Lakhs)',
          color: this.themeColors.textSecondary
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        beginAtZero: true,
        ticks: {
          color: this.themeColors.textSecondary,
          callback: function (value) {
            return value + '%'
          }
        },
        grid: {
          drawOnChartArea: false
        },
        title: {
          display: true,
          text: 'Growth Rate (%)',
          color: this.themeColors.textSecondary
        }
      }
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: this.themeColors.textPrimary,
          font: { size: 12 }
        }
      }
    }
  }

  // Support Data
  supportData: SupportTicket[] = [
    {
      id: 'CLM-001',
      type: 'Claim',
      customer: 'Rajesh Kumar',
      customerEmail: 'rajesh.kumar@email.com',
      status: 'In-Progress',
      priority: 'High',
      created: new Date('2024-01-15')
    },
    {
      id: 'END-002',
      type: 'Endorsement',
      customer: 'Priya Sharma',
      customerEmail: 'priya.sharma@email.com',
      status: 'Settled',
      priority: 'Medium',
      created: new Date('2024-01-14')
    },
    {
      id: 'CLM-003',
      type: 'Claim',
      customer: 'Amit Singh',
      customerEmail: 'amit.singh@email.com',
      status: 'Raised',
      priority: 'High',
      created: new Date('2024-01-13')
    },
    {
      id: 'END-004',
      type: 'Endorsement',
      customer: 'Neha Patel',
      customerEmail: 'neha.patel@email.com',
      status: 'In-Progress',
      priority: 'Low',
      created: new Date('2024-01-12')
    },
    {
      id: 'CLM-005',
      type: 'Claim',
      customer: 'Suresh Mehta',
      customerEmail: 'suresh.mehta@email.com',
      status: 'Settled',
      priority: 'Medium',
      created: new Date('2024-01-11')
    },
    {
      id: 'END-006',
      type: 'Endorsement',
      customer: 'Kavita Jain',
      customerEmail: 'kavita.jain@email.com',
      status: 'Raised',
      priority: 'Low',
      created: new Date('2024-01-10')
    }
  ]

  // Partner Acquisition Race Data
  partnerAcquisitionRace: PartnerAcquisitionRace[] = [
    { teamName: 'Team Alpha', acquisitions: 25, percentage: 100, rank: 1 },
    { teamName: 'Team Beta', acquisitions: 22, percentage: 88, rank: 2 },
    { teamName: 'Team Gamma', acquisitions: 18, percentage: 72, rank: 3 },
    { teamName: 'Team Delta', acquisitions: 15, percentage: 60, rank: 4 },
    { teamName: 'Team Epsilon', acquisitions: 12, percentage: 48, rank: 5 }
  ]

  // Battle Leaderboard Data
  battleLeaderboard: BattleLeaderboard[] = [
    {
      name: 'Rajesh Kumar',
      achievement: 'Highest Premium Collection',
      score: '₹12.5L'
    },
    {
      name: 'Priya Sharma',
      achievement: 'Most Policies Sold',
      score: '145 Policies'
    },
    { name: 'Amit Singh', achievement: 'Best Conversion Rate', score: '28.5%' },
    {
      name: 'Neha Patel',
      achievement: 'Top Customer Satisfaction',
      score: '96%'
    },
    {
      name: 'Suresh Mehta',
      achievement: 'Fastest Response Time',
      score: '1.2 hrs'
    }
  ]

  // SLA KPIs
  slaKPIs = {
    firstResponseTime: '2.3 hrs',
    resolutionTime: '18.5 hrs',
    customerSatisfaction: '92%',
    ticketsResolved: '87%'
  }

  // Support Tickets Summary
  supportTicketsSummary = {
    open: 23,
    closed: 167,
    totalTickets: 190
  }

  // Battle Metrics
  battleMetrics: BattleMetric[] = [
    { label: 'Policy Count (LM vs TM)', value: '+8.2%', change: 8.2 },
    { label: 'Net Premium (LM vs TM)', value: '+12.5%', change: 12.5 },
    { label: 'New Partners (LM vs TM)', value: '+15 partners', change: 15 },
    { label: 'Active Partners', value: '68%', change: 5.3 }
  ]

  // Sales Comparison Data
  salesComparisonData = {
    lastMonth: { policies: 1850, premium: 890000 },
    thisMonth: { policies: 2100, premium: 1025000 }
  }

  // Partner Activations
  partnerActivations = {
    active: 68,
    pending: 15,
    dormant: 12
  }

  // AI Insights Data
  aiInsights: AIInsights = {
    revenueForecast: 3200000,
    growthProbability: 87,
    churnAlerts: 23,
    highValueCustomers: 156,
    newSegments: 3
  }

  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router,
    public activatedRoute: ActivatedRoute
  ) {
    //Type => 1=employee,2=posp
    this.loginType = this.api.GetUserData('Type')
    this.posId = this.api.GetUserData('code')
    this.status = this.api.GetUserData('status')

    this.host = window.location.hostname

    if (window.location.hostname == 'uatbpm.retroinsurance.in') {
      this.webUrl = 'https://uat.retroinsurance.in/motor-process?'
    } else if (window.location.hostname == 'bpm.expertcover.in') {
      this.webUrl = 'https://expertcover.in/motor-process?'
    } else if (window.location.hostname == 'uatbpm.expertcover.in') {
      this.webUrl = 'https://uat.expertcover.in/motor-process?'
    } else if (window.location.hostname == 'bpm.expertcapital.in') {
      this.webUrl = 'https://expertcapital.in/motor-process?'
    } else if (window.location.hostname == 'bpm.insurefast.in') {
      this.webUrl = 'https://insurefast.in/motor-process?'
    } else {
      this.webUrl = window.location.hostname + '/motor-process?'
    }

    if (this.loginType == '2' && this.status == '6') {
      //window.location.replace("/training/start");
      this.router.navigate(['/training/start'])
    }
  }

  ngOnInit () {
    if (
      this.host == 'bpm.insurefast.in' ||
      this.host == 'uatbpm.flaskitsolutions.com'
    ) {
      this.getLeadCount('daily')
      this.getBookedPolicyCount('daily')
      this.getCustomerCount('daily')
      this.getSalesCount('daily')
      this.getSalesChart()
      const savedTheme = localStorage.getItem('dashboard-theme')
      this.isDarkMode = savedTheme === 'dark'

      // Update chart colors based on theme
      this.updateChartColors()
    }
    this.loadBusinessOverview()
    this.loadPolicyTrend()
    this.fetchEndorsementClaimStats()
    this.getTeamPerformance()
    this.UserStatsPieChar()
    // this.dateRange = new FormControl({ start: new Date(2021, 2, 27), end: new Date(2021, 3, 7) });
  }

  countFilter (e: any) {
    this.filterValue = e
    this.getLeadCount(e)
    this.getBookedPolicyCount(e)
    this.getCustomerCount(e)
    this.getSalesCount(e)
  }

  DateFilter (e: any) {
    this.filterValue = 'Custom'
    let dateObj = {
      startDate: moment(this.dateRange.start).format('YYYY-MM-DD'),
      endDate: moment(this.dateRange.end).format('YYYY-MM-DD')
    }
    this.getLeadCount(dateObj)
    this.getBookedPolicyCount(dateObj)
    this.getCustomerCount(dateObj)
    this.getSalesCount(dateObj)
    console.log('Start Date:', this.dateRange.start)
    console.log('End Date:', this.dateRange.end)
  }

  countNavigate (e: any) {
    if (e == 'leads') {
      this.router.navigate(['/my-cases/online-quotation/Motor'])
    } else if (e == 'customer') {
      this.router.navigate(['#'])
    } else if (e == 'bookedLeads') {
      this.router.navigate(['/my-cases/policies/Motor'])
    } else if (e == 'sales') {
      this.router.navigate(['/business-login/qc-report/Motor'])
    }
  }

  getLeadCount (e: any) {
    this.leadFilter = typeof e == 'string' ? e : ''
    let postData = {
      reportType: this.leadFilter,
      startDate: typeof e == 'object' ? e?.startDate : '',
      endDate: typeof e == 'object' ? e?.endDate : ''
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/dashboard/getAllLeads`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.leadCount = result['data']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  getBookedPolicyCount (e: any) {
    this.bookedLeadFilter = typeof e == 'string' ? e : ''
    let postData = {
      reportType: this.bookedLeadFilter,
      case_status: 'Policy Document Success',
      startDate: typeof e == 'object' ? e?.startDate : '',
      endDate: typeof e == 'object' ? e?.endDate : ''
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/dashboard/getAllLeads`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.bookedLeadCount = result['data']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  getCustomerCount (e: any) {
    this.customerFilter = typeof e == 'string' ? e : ''
    let postData = {
      reportType: this.customerFilter,
      startDate: typeof e == 'object' ? e?.startDate : '',
      endDate: typeof e == 'object' ? e?.endDate : ''
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/dashboard/getAllCustomerCount`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.customerCount = result['data']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  getSalesCount (e: any) {
    this.salesFilter = typeof e == 'string' ? e : ''
    let postData = {
      reportType: this.salesFilter,
      startDate: typeof e == 'object' ? e?.startDate : '',
      endDate: typeof e == 'object' ? e?.endDate : ''
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/dashboard/getNetPremium`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.salesCount = result['data']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  getSalesChart () {
    let postData = {
      // reportType: this.salesFilter,
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/dashboard/getMonthlySalesReport`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.monthlySalesChartData = result['data'].reverse()
          this.barChartData['labels'] = this.monthlySalesChartData.map(
            (i: any) => i.monthName + ' (' + i.year + ')'
          )
          this.barChartData['datasets'][0]['data'] =
            this.monthlySalesChartData.map((i: any) => i.fwNetPremium)
          this.barChartData['datasets'][1]['data'] =
            this.monthlySalesChartData.map((i: any) => i.twNetPremium)
          // if(this.barChartData){
          //   this.bar = true
          // }
          if (this.barChartData) {
            this.bar = true
            setTimeout(() => {
              this.barChartData = { ...this.barChartData }
            })
          }
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }
  // _________________________________________________________________insurernce24_______________________________________________

  get themeColors () {
    return {
      primary: this.isDarkMode ? '#4dabf7' : '#0066cc',
      secondary: this.isDarkMode ? '#adb5bd' : '#6c757d',
      success: this.isDarkMode ? '#51cf66' : '#28a745',
      danger: this.isDarkMode ? '#ff6b6b' : '#dc3545',
      warning: this.isDarkMode ? '#ffd43b' : '#ffc107',
      info: this.isDarkMode ? '#74c0fc' : '#17a2b8',
      textPrimary: this.isDarkMode ? '#ffffff' : '#212529',
      textSecondary: this.isDarkMode ? '#fefefeff' : '#6c757d',
      bgPrimary: this.isDarkMode ? '#1a1d23' : '#ffffff',
      bgSecondary: this.isDarkMode ? '#2c3034' : '#f8f9fa',
      borderColor: this.isDarkMode ? '#495057' : '#e9ecef',
      gridColor: this.isDarkMode ? '#bdbdbdff' : 'rgba(0, 0, 0, 0.1)'
    }
  }

  private buildPolicyTrendOptions (
    growthData?: any
  ): ChartConfiguration['options'] {
    console.log(growthData, 'growth data')
    console.log(this.selectedFilter, ' selected Filter')

    let titleText = ''

    switch (this.selectedFilter?.toLowerCase()) {
      case 'year':
        titleText = `YoY Growth: ${growthData}%`
        break
      case 'month':
        titleText = `MoM Growth: ${growthData}%`
        break
      case 'quarter':
        titleText = `QoQ Growth: ${growthData}%`
        break
      case 'day':
        titleText = `DoD Growth: ${growthData}%`
        break
      default:
        titleText = `Growth: +0%`
        break
    }

    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: this.themeColors.textPrimary,
            font: { size: 12 }
          }
        },
        title: {
          display: true,
          text: titleText,
          color: this.themeColors.textPrimary,
          font: { size: 14, weight: 'bold' }
        }
      },
      scales: {
        x: {
          ticks: { color: this.themeColors.textSecondary },
          grid: { color: this.themeColors.gridColor }
        },
        y: {
          type: 'linear',
          position: 'left',
          beginAtZero: true,
          ticks: {
            color: this.themeColors.textSecondary,
            callback: (value: any) => value + ' Policies'
          },
          title: {
            display: true,
            text: 'Policy Count',
            color: this.themeColors.textSecondary
          },
          grid: { color: this.themeColors.gridColor }
        },
        y1: {
          type: 'linear',
          position: 'right',
          beginAtZero: true,
          ticks: {
            color: this.themeColors.textSecondary,
            callback: (value: any) => '₹ ' + this.formatToUnits(Number(value))
          },
          title: {
            display: true,
            text: 'Premium (₹)',
            color: this.themeColors.textSecondary
          },
          grid: { drawOnChartArea: false }
        }
      }
    }
  }

  private buildNetPremiumOptions (): ChartConfiguration['options'] {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: this.themeColors.textPrimary,
            font: { size: 12 }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: this.themeColors.textSecondary },
          grid: { color: this.themeColors.gridColor }
        },
        y: {
          type: 'linear',
          position: 'left',
          beginAtZero: true,
          ticks: {
            color: this.themeColors.textSecondary,
            callback: (value: any) => '₹ ' + this.formatToUnits(Number(value))
          },
          title: {
            display: true,
            text: 'Premium Amount (₹)',
            color: this.themeColors.textSecondary
          },
          grid: { color: this.themeColors.gridColor }
        },
        y1: {
          type: 'linear',
          position: 'right',
          beginAtZero: true,
          ticks: {
            color: this.themeColors.textSecondary,
            callback: (value: any) =>
              this.formatToUnits(Number(value)) + ' Policies'
          },
          title: {
            display: true,
            text: 'Policy Count',
            color: this.themeColors.textSecondary
          },
          grid: { drawOnChartArea: false }
        }
      }
    }
  }

  loadBusinessOverview () {
    this.api.IsLoading()
    console.log(this.selectedFilter, 'this.selectedFilter')

    const postData = {
      reportType: this.selectedFilter
    }
    console.log(postData, 'postData')

    this.api.HttpPost('v1/dashboard/business-overview', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result.status === 'success') {
          this.totals = result.totals
          const kpi = this.prepareKPIData(result.productWise)
          // const chart =this.prepareCharts(result.productWise);
          console.log(kpi, ' kpi')
          console.log(this.policyKPIs, 'kpis data')
          // console.log(chart," chart");
        } else {
          alert(result['message'])
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  loadPolicyTrend () {
    this.api.IsLoading()

    const postData = {
      filterType: this.selectedFilter
    }

    this.api.HttpPost('v1/dashboard/getPolicyTrend', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result.status === 'success' && result.policyTrend) {
          const policyData = result.policyTrend.datasets?.[0]?.data || []
          const premiumData = result.policyTrend.datasets?.[1]?.data || []

          this.policyTrendData = {
            labels: result.policyTrend.labels || [],
            datasets: [
              {
                label: 'This Year (Count)',
                data: policyData,
                borderColor: this.themeColors.primary,
                backgroundColor: this.themeColors.primary + '20',
                tension: 0.4,
                fill: true,
                yAxisID: 'y'
              },
              {
                label: 'Premium (₹)',
                data: premiumData,
                borderColor: this.themeColors.success,
                backgroundColor: this.themeColors.success + '20',
                tension: 0.4,
                fill: false,
                yAxisID: 'y1',
                type: 'line'
              }
            ]
          }
          this.netPremiumMultiAxisData = {
            labels: result.productWise?.map((p: any) => p.type) || [],
            datasets: [
              {
                label: 'Net Premium (₹)',
                data: result.productWise?.map((p: any) => p.revenue) || [],
                backgroundColor: this.themeColors.primary + '70',
                borderColor: this.themeColors.primary,
                yAxisID: 'y'
              },
              {
                label: 'Policy Count',
                data: result.productWise?.map((p: any) => p.count) || [],
                backgroundColor: this.themeColors.secondary + '70',
                borderColor: this.themeColors.secondary,
                yAxisID: 'y1'
              }
            ]
          }
          const growthMetrics = result.policyChangePercent
          console.log(growthMetrics, 'growthMetrics')

          this.policyTrendOptions = this.buildPolicyTrendOptions(growthMetrics)
          this.netPremiumMultiAxisOptions = this.buildNetPremiumOptions()

          console.log(this.policyTrendData, 'policyTrendData')
          console.log(this.netPremiumMultiAxisData, 'netPremiumMultiAxisData')
        } else {
          this.api.toast('warning', result.message || 'No data found')
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast(
          'error',
          err.error?.errors?.[0]?.displayMessage || 'Server error'
        )
      }
    )
  }

  getTeamPerformance () {
    this.api.IsLoading()

    const postData = {
      filterType: this.selectedFilter
    }

    this.api.HttpPost('v1/dashboard/getTeamPerformance', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result.status === 'success') {
          this.updatePerformers(result.data)
        } else {
          this.api.toast('warning', result.message || 'No data found')
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast(
          'error',
          err.error?.errors?.[0]?.displayMessage || 'Server error'
        )
      }
    )
  }

updatePerformers(data: any): void {
  const agents =
    this.performingFilter === 'netPremium'
      ? data.topAgentsByNet || []
      : data.topAgentsByPolicy || []

  const employees =
    this.performingFilter === 'netPremium'
      ? data.topEmployeesByNet || []
      : data.topEmployeesByPolicy || []

  const topAgentMax =
    this.performingFilter === 'netPremium'
      ? Math.max(...agents.map((a:any) => a.netPremium || 0), 1)
      : Math.max(...agents.map((a:any) => a.policyCount || 0), 1)

  const topEmployeeMax =
    this.performingFilter === 'netPremium'
      ? Math.max(...employees.map((a:any) => a.netPremium || 0), 1)
      : Math.max(...employees.map((a:any) => a.policyCount || 0), 1)

  this.topAgents = agents.map((a:any) => {
    const sales =
      this.performingFilter === 'netPremium' ? a.netPremium : a.policyCount

    return {
      name: a.agent_name,
      sales,
      displayValue:
        this.performingFilter === 'netPremium'
          ? '₹ ' + sales.toLocaleString('en-IN')
          : sales,
      percentage: (sales / topAgentMax) * 100
    }
  })

  this.topEmployees = employees.map((a:any )=> {
    const sales =
      this.performingFilter === 'netPremium' ? a.netPremium : a.policyCount

    return {
      name: a.rm_name,
      sales,
      displayValue:
        this.performingFilter === 'netPremium'
          ? '₹ ' + sales.toLocaleString('en-IN')
          : sales,
      percentage: (sales / topEmployeeMax) * 100
    }
  })
}


  formatToUnits (value: any) {
    const num = Number(value)

    if (isNaN(num)) return value

    if (num >= 1e7) {
      return (num / 1e7).toFixed(2).replace(/\.00$/, '') + ' Cr'
    } else if (num >= 1e5) {
      return (num / 1e5).toFixed(2).replace(/\.00$/, '') + ' L'
    } else if (num >= 1e3) {
      return (num / 1e3).toFixed(2).replace(/\.00$/, '') + ' K'
    } else {
      return num.toString()
    }
  }

prepareKPIData(productWise: any[]) {
  const allProducts = ['PC', 'TW', 'GCV', 'Health', 'Travel', 'PCV', 'Misc D'];

  const productMap = new Map(productWise.map(p => [p.product, p]));

  this.policyKPIs = allProducts.map(type => {
    const p = productMap.get(type);
    const revenue = p ? p.currentRevenue || 0 : 0;
    const formattedRevenue = this.formatToUnits(revenue);

    // Prepare tooltip text for booked policies per insurer
    let tooltipText = '';
    if (p && p.booked && p.booked.length) {
      tooltipText = p.booked
        .map((b:any) => `${b.insurerName}: ${b.count}`)
        .join('<br>'); // use <br> for line breaks in tooltip
    }

    return {
      type,
      count: p ? p.currentPolicies : 0,
      growth: p ? parseFloat(p.policyChange) : 0,
      premium: formattedRevenue,
      qcByDone:p?.qcByDone || 0,
      booked: p?.booked || [],
      unbooked: p?.unbooked || 0,
      tooltipText
    };
  });
}


  fetchEndorsementClaimStats () {
    this.api.IsLoading()
    console.log(this.selectedFilter, 'this.selectedFilter')

    const postData = {
      filterType: this.selectedFilter
    }
    console.log(postData, 'postData')

    this.api.HttpPost('v1/dashboard/endorsement-claim-stats', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result.status === 'success') {
          const apiData: EndorsementItem[] = result.endorsementsBreakdown || []

          console.log(apiData," api data");
          

          const apiMap = new Map<string, EndorsementItem>(
            apiData.map((e: EndorsementItem) => [e.type, e])
          )

          this.endorsementsBreakdown = this.MASTER_ENDORSEMENTS.map(type => {
            const apiItem = apiMap.get(type) as EndorsementItem | undefined

            return {
              type,
              description:
                apiItem?.description || `${type} endorsement summary`,
              raised: apiItem?.raised ?? 0,
              inProgress: apiItem?.inProgress ?? 0,
              settled: apiItem?.settled ?? 0,
              rejected: apiItem?.rejected ?? 0,
              raisedPercentage: apiItem?.raisedPercentage ?? 0,
              progressPercentage: apiItem?.progressPercentage ?? 0,
              settledPercentage: apiItem?.settledPercentage ?? 0,
              rejectedPercentage: apiItem?.rejectedPercentage ?? 0,
              icon: '../../../../../assets/images/endorsement.png'
            } as EndorsementItem
          })

          this.claimsTimeline = result.claimsTimeline.map((item: any) => ({
            ...item,
            icon: '../../../../assets/images/claim.png'
          }))
        } else {
          alert(result['message'])
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  // prepareCharts (productWise: any[]) {
  //   // Policy Trend Chart (dummy time series using current/previous data)
  //   this.policyTrendData = {
  //     labels: ['Previous', 'Current'],
  //     datasets: productWise.map(p => ({
  //       label: p.product,
  //       data: [p.previousPolicies, p.currentPolicies],
  //       borderColor: '#3b82f6',
  //       backgroundColor: '#3b82f620',
  //       fill: true
  //     }))
  //   }

  //   // Net Premium Multi-Axis Chart
  //   this.netPremiumMultiAxisData = {
  //     labels: productWise.map(p => p.product),
  //     datasets: [
  //       {
  //         label: 'Premium Amount (₹)',
  //         data: productWise.map(p => p.currentRevenue),
  //         backgroundColor: '#2563eb',
  //         borderColor: '#2563eb',
  //         borderWidth: 2,
  //         yAxisID: 'y'
  //       },
  //       {
  //         label: 'Policy Count',
  //         data: productWise.map(p => p.currentPolicies),
  //         backgroundColor: '#22c55e',
  //         borderColor: '#22c55e',
  //         borderWidth: 2,
  //         yAxisID: 'y1'
  //       }
  //     ]
  //   }
  // }

  UserStatsPieChar () {
    this.api.IsLoading()
    this.api.HttpPost('v1/dashboard/getUserStatsPieChart', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result.status === 'success') {
          this.updatePerformers(result.data)

          this.channelPartnerData = {
            labels: [
              'Active',
              'Inactive',
              'Rejected',
              'Incomplete',
              'Pending QC'
            ],
            datasets: [
              {
                data: [
                  result.data.agentStats.active,
                  result.data.agentStats.inactive,
                  result.data.agentStats.rejected,
                  result.data.agentStats.incomplete,
                  result.data.agentStats.pendingQC
                ],
                backgroundColor: [
                  this.themeColors.success,
                  this.themeColors.warning,
                  this.themeColors.danger,
                  this.themeColors.info,
                  this.themeColors.secondary
                ],
                borderWidth: 2
              }
            ]
          }

          this.employeeData = {
            labels: ['Active', 'Inactive', 'Resigned'],
            datasets: [
              {
                data: [
                  result.data.employeeStats.active,
                  result.data.employeeStats.inactive,
                  result.data.employeeStats.resigned
                ],
                backgroundColor: [
                  this.themeColors.success,
                  this.themeColors.warning,
                  this.themeColors.danger
                ],
                borderWidth: 2
              }
            ]
          }
        } else {
          this.api.toast('warning', result.message || 'No data found')
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast(
          'error',
          err.error?.errors?.[0]?.displayMessage || 'Server error'
        )
      }
    )
  }

  hasChartData (chartData: any): boolean {
    if (!chartData || !chartData.datasets || !chartData.datasets[0])
      return false

    const data = chartData.datasets[0].data

    return Array.isArray(data) && data.some(v => Number(v) > 0)
  }

  toggleTheme () {
    this.isDarkMode = !this.isDarkMode
    localStorage.setItem('dashboard-theme', this.isDarkMode ? 'dark' : 'light')

    // Update all chart colors when theme changes
    this.updateChartColors()
  }

  updateChartColors () {
    // Update Policy Trend Chart
    this.policyTrendData.datasets[0].borderColor = this.themeColors.primary
    this.policyTrendData.datasets[0].backgroundColor =
      this.themeColors.primary + '20'
    this.policyTrendData.datasets[1].borderColor = this.themeColors.secondary
    this.policyTrendData.datasets[1].backgroundColor =
      this.themeColors.secondary + '20'
    this.policyTrendData.datasets[2].borderColor = this.themeColors.success
    this.policyTrendData.datasets[2].backgroundColor =
      this.themeColors.success + '20'

    // Update chart options colors
    this.updateChartOptionsColors()
  }

  updateChartOptionsColors () {
    // Update all chart options with theme colors
    const charts = [
      this.policyTrendOptions,
      this.netPremiumMultiAxisOptions,
      this.leadFunnelMultiAxisOptions,
      this.renewalPipelineMultiAxisOptions,
      this.quotesComparisonOptions,
      this.channelPartnerOptions,
      this.teamComparisonMultiAxisOptions,
      this.earningsBreakdownMultiAxisOptions
    ]

    charts.forEach(options => {
      if (options?.plugins?.legend?.labels) {
        options.plugins.legend.labels.color = this.themeColors.textPrimary
      }
      if (options?.plugins?.title) {
        options.plugins.title.color = this.themeColors.textPrimary
      }
      if (options?.scales) {
        Object.keys(options.scales).forEach(scaleKey => {
          const scale = options.scales?.[scaleKey]
          if (scale) {
            if (scale.ticks) {
              scale.ticks.color = this.themeColors.textSecondary
            }
            if (scale.grid) {
              scale.grid.color = this.themeColors.gridColor
            }
            if ((scale as any).title) {
              ;(scale as any).title.color = this.themeColors.textSecondary
            }
          }
        })
      }
    })
  }

  onFilterChange (filter: string) {
    this.selectedFilter = filter
    console.log('Filter changed to:', filter)
    this.loadBusinessOverview()
    this.fetchEndorsementClaimStats()
    this.loadPolicyTrend()
    this.getTeamPerformance()
    // In a real implementation, you would fetch data based on the selected filter
  }
  onFilterPerforming (filter: 'netPremium' | 'policyCount') {
    this.performingFilter = filter
    this.getTeamPerformance()
  }

  exportData (dataType: string) {
    console.log('Exporting data for:', dataType)
    // In a real implementation, you would export the data
  }

  viewAllTickets () {
    console.log('Navigating to all tickets view')
    // In a real implementation, you would navigate to a detailed tickets view
  }

  drillDownChart (chartType: string) {
    console.log('Drilling down into:', chartType)
    // In a real implementation, you would show detailed breakdown
  }

  viewTicket (ticketId: string) {
    console.log('Viewing ticket:', ticketId)
    // In a real implementation, you would navigate to ticket details
  }

  editTicket (ticketId: string) {
    console.log('Editing ticket:', ticketId)
    // In a real implementation, you would open ticket edit modal
  }

  getSalesPercentage (
    period: 'lastMonth' | 'thisMonth',
    type: 'policies' | 'premium'
  ): number {
    const maxValue = Math.max(
      this.salesComparisonData.lastMonth[type],
      this.salesComparisonData.thisMonth[type]
    )
    return (this.salesComparisonData[period][type] / maxValue) * 100
  }

  getActivationPercentage (type: 'active' | 'pending' | 'dormant'): number {
    const total =
      this.partnerActivations.active +
      this.partnerActivations.pending +
      this.partnerActivations.dormant
    return Math.round((this.partnerActivations[type] / total) * 100)
  }
  getProductImage (product: string): string {
    switch (product) {
      case 'PC':
        return '../../../../assets/images/car.png'
      case 'TW':
        return 'assets/images/bycicle.png'
      case 'GCV':
        return 'assets/images/truck(gcv).png'
      case 'Health':
        return 'assets/images/healthcare.png'
      case 'Travel':
        return 'assets/images/airplane.png'
      case 'PCV':
        return 'assets/images/taxi.png'
      case 'Misc D':
        return 'assets/images/misc-d.png'
      default:
        return 'assets/images/analysis.svg' // fallback icon
    }
  }
}
