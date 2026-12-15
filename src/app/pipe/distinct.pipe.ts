import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'distinct'
})
export class DistinctPipe implements PipeTransform {
  transform(array: any[], key: string): any[] {
    if (!Array.isArray(array) || !key) return [];

    const uniqueMap = new Map();

    array.forEach(item => {
      if (item && item[key] !== undefined) {
        uniqueMap.set(item[key], item);
      }
    });

    return Array.from(uniqueMap.values());
  }
}
