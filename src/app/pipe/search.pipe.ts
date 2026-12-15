import { Pipe, PipeTransform } from '@angular/core'

@Pipe({
  name: 'search'
})
export class SearchPipe implements PipeTransform {
  transform (items: any[], searchTxt: string): any[] {
    if (!items || !items.length) return items
    if (!searchTxt || !searchTxt.length) return items
    return items.filter(item => {
      if(!item.name) return console.log('No name');
      return (
        item.name.toString().toLowerCase().indexOf(searchTxt.toLowerCase()) > -1
      )
    })
  }
}
