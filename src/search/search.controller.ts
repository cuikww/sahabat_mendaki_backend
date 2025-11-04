// src/search/search.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchDto } from './dto/search.dto';
import { Public } from '.././auth/decorators/public.decorator';

@Controller('search')
export class SearchController {
    constructor(private readonly searchService: SearchService) { }

    @Public()
    @Get()
    async search(@Query() searchDto: SearchDto) {
        return this.searchService.search(searchDto);
    }
}