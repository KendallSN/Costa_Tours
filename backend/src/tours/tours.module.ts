import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UploadsModule } from '../uploads/uploads.module';
import { DeparturesController } from './departures.controller';
import { DeparturesService } from './departures.service';
import { Departure, DepartureSchema } from './schemas/departure.schema';
import { Tour, TourSchema } from './schemas/tour.schema';
import { ToursController } from './tours.controller';
import { ToursService } from './tours.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Tour.name, schema: TourSchema },
      { name: Departure.name, schema: DepartureSchema },
    ]),
    UploadsModule,
  ],
  controllers: [ToursController, DeparturesController],
  providers: [ToursService, DeparturesService],
  exports: [ToursService, DeparturesService, MongooseModule],
})
export class ToursModule {}
