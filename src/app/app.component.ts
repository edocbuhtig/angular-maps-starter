import { httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  GoogleMap,
  MapAdvancedMarker,
  MapInfoWindow,
} from '@angular/google-maps';

export interface Store {
  idStore: number;
  Store: string;
  Latitude: number;
  Longitude: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  imports: [GoogleMap, MapAdvancedMarker, MapInfoWindow],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  storesResource = httpResource<Store[]>('./stores.json');

  mapOptions: google.maps.MapOptions = {
    mapId: 'GOOGLE_MAP_ID',
  };

  markerOptions: google.maps.marker.AdvancedMarkerElementOptions = {
    gmpDraggable: false,
  };

  center: google.maps.LatLngLiteral = { lat: -12.0672583, lng: -77.0378634 };

  zoom = 14;

  selectedStore = signal<Store | null>(null);

  private mapReference = viewChild.required<GoogleMap>(GoogleMap);
  private storesReference = viewChildren<ElementRef<HTMLDivElement>>('store');
  private advancedMarkers = viewChildren<MapAdvancedMarker>(MapAdvancedMarker);
  private infoWindowReference =
    viewChild.required<MapInfoWindow>(MapInfoWindow);

  changeLocation(store: Store, marker?: MapAdvancedMarker, index?: number) {
    this.infoWindowReference().close();

    this.selectedStore.set(store);
    this.mapReference().panTo({ lat: store.Latitude, lng: store.Longitude });

    const template = `<p>${this.selectedStore()?.Store}</p>
    <p>${store.Latitude}, ${store.Longitude}</p>
    <p>${store.idStore}</p>
    `;
    this.infoWindowReference().open(
      marker ?? this.advancedMarkers().at(index!),
      false,
      template,
    );

    const storeIndex = this.storesResource
      .value()
      ?.findIndex((s) => s.idStore === store.idStore);

    if (storeIndex !== undefined && storeIndex >= 0) {
      const element = this.storesReference().at(storeIndex);

      element?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }

  getMarkerContent(store: Store) {
    if (store.idStore === this.selectedStore()?.idStore) {
      const beachFlag =
        'https://www.starbucks.pe/Multimedia/subsecciones/ULTIMATE_CARAMEL_FRAPP_V3.png';
      let imgTag = document.createElement('img');
      imgTag.src = beachFlag;
      imgTag.width = 40;
      imgTag.height = 40;

      return imgTag;
    }

    return null;
  }
}
