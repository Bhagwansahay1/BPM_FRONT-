import { Component } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'
declare var $: any

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  Menus: any = []
  username: string = ''
  logo: string = ''
  url_type: any
  user_type: any

  constructor (public api: ApiService) {
    var current_host = window.location.hostname

    if (current_host == 'bpm.expertcapital.in') {
      this.logo = 'assets/images/logo/expertcapital.png'
    } else if (current_host == 'bpm.expertcover.in') {
      this.logo = 'assets/images/logo/expertcover.png'
    } else if (current_host == 'bpm.insurance24.in') {
      this.logo = 'assets/images/logo/insurance24.png'
    } else if (current_host == 'bpm.insurefast.in') {
      this.logo = 'assets/images/logo/insurefast.png'
    } else {
      this.logo = 'assets/images/avatar.png'
    }

    this.username = this.api.GetUserData('Name')
    this.user_type = this.api.GetUserData('Type')
    console.log('first', this.user_type)

    if (this.user_type == '3' || this.user_type == '1') {
      this.url_type = '/employee'
    } else {
      this.url_type = '/cp'
    }
    this.menu()
  }

  menu () {
    const userType = this.api.GetUserData('Type')

    this.api.HttpPost('v1/bpm/getUserRights', { user_type: userType }).then(

      (result: any) => {
        console.log('Menu Result:- ', result)
        if (result['data']['status'] == true) {
          this.Menus = result['data']['data']
          console.log('Menus:- ', this.Menus);
          
        } else {
          this.api.toast('warning', result['data']['message'])
        }
      },
      err => {
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  // anchorClicked (event: any) {
  //   let target = event.srcElement.id
  //   console.log('AnchorClicked:- ', target)
  //   //console.log(target);

  //   let $li = $('#' + target.replace('chevron', 'li')).parent()

  //   console.log('First:- ', $li)

  //   if ($li.is('.active')) {
  //     $li.removeClass('active active-sm')
  //     $('ul:first', $li).slideUp(function () {})
  //   } else {
  //     // prevent closing menu if we are on child menu
  //     if (!$li.parent().is('.child_menu')) {
  //       $('#sidebar-menu').find('li').removeClass('active active-sm')
  //       $('#sidebar-menu').find('li ul').slideUp()
  //     }

  //     $li.addClass('active')

  //     $('ul:first', $li).slideDown(function () {})
  //   }
  // }

  anchorClicked (event: any) {
    const $clickedLi = $(event.currentTarget).parent()

    // If already open, just close it
    if ($clickedLi.hasClass('active')) {
      $clickedLi.removeClass('active active-sm')
      $clickedLi.children('ul').slideUp()
      return
    }

    // Only close sibling menus, NOT all menus globally
    $clickedLi.siblings('li').removeClass('active active-sm')
    $clickedLi.siblings('li').find('ul').slideUp()

    // Open the clicked one
    $clickedLi.addClass('active')
    $clickedLi.children('ul').slideDown()
  }

  subAnchorClicked (event: any) {
    const $clickedLi = $(event.currentTarget).parent()

    // If already open, close it
    if ($clickedLi.hasClass('active')) {
      $clickedLi.removeClass('active active-sm')
      $clickedLi.children('ul').slideUp()
      return
    }

    // Only close siblings of the current submenu, not the whole sidebar
    $clickedLi.siblings('li').removeClass('active active-sm')
    $clickedLi.siblings('li').find('ul').slideUp()

    // Open the clicked one
    $clickedLi.addClass('active')
    $clickedLi.children('ul').slideDown()
  }

  plot () {
    console.log('in sidebar')

    var BODY = $('body')
    var MENU_TOGGLE = $('#menu_toggle')
    var SIDEBAR_MENU = $('#sidebar-menu')
    var SIDEBAR_FOOTER = $('.sidebar-footer')
    var LEFT_COL = $('.left_col')
    var RIGHT_COL = $('.right_col')
    var NAV_MENU = $('.nav_menu')
    var FOOTER = $('footer')

    let $a = SIDEBAR_MENU.find('a')
    SIDEBAR_MENU.find('a').on('click', (ev: any) => {
      let $li = $(this).parent()

      if ($li.is('.active')) {
        $li.removeClass('active active-sm')
        $('ul:first', $li).slideUp(() => {
          this.setContentHeight()
        })
      } else {
        // prevent closing menu if we are on child menu
        if (!$li.parent().is('.child_menu')) {
          SIDEBAR_MENU.find('li').removeClass('active active-sm')
          SIDEBAR_MENU.find('li ul').slideUp()
        }

        $li.addClass('active')

        $('ul:first', $li).slideDown(() => {
          this.setContentHeight()
        })
      }
    })

    // toggle small or large menu
    MENU_TOGGLE.on('click', () => {
      if (BODY.hasClass('nav-md')) {
        SIDEBAR_MENU.find('li.active ul').hide()
        SIDEBAR_MENU.find('li.active')
          .addClass('active-sm')
          .removeClass('active')
      } else {
        SIDEBAR_MENU.find('li.active-sm ul').show()
        SIDEBAR_MENU.find('li.active-sm')
          .addClass('active')
          .removeClass('active-sm')
      }

      BODY.toggleClass('nav-md nav-sm')

      this.setContentHeight()
    })
  }

  setContentHeight () {
    // reset height

    var BODY = $('body')
    var MENU_TOGGLE = $('#menu_toggle')
    var SIDEBAR_MENU = $('#sidebar-menu')
    var SIDEBAR_FOOTER = $('.sidebar-footer')
    var LEFT_COL = $('.left_col')
    var RIGHT_COL = $('.right_col')
    var NAV_MENU = $('.nav_menu')
    var FOOTER = $('footer')

    RIGHT_COL.css('min-height', $(window).height())

    const bodyHeight = BODY.outerHeight()
    const footerHeight = BODY.hasClass('footer_fixed') ? -10 : FOOTER.height()
    const leftColHeight = LEFT_COL.eq(1).height() + SIDEBAR_FOOTER.height()
    let contentHeight = bodyHeight < leftColHeight ? leftColHeight : bodyHeight

    // normalize content
    contentHeight -= NAV_MENU.height() + footerHeight

    RIGHT_COL.css('min-height', contentHeight)
  }
}
