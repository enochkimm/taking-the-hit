# Data

## deaths.csv

Known boxing deaths per year, 1890 to 2009. 120 rows, one per year.

- Source: Svinth, J. R. "Death Under the Spotlight: The Manuel Velazquez Boxing Fatality Collection." Journal of Combative Sport, October 2011. Table 3, deaths by year, 1890 to 2011.
  https://ejmas.com/jcs/velazquez/Death_Under_the_Spotlight_2011_Final.pdf
- Counts every death in the collection for that year. The collection doesn't split this table into pro and amateur.
- Each decade's yearly numbers add up to the decade total printed in the same table (checked in code).
- 2010 and 2011 are left out. The table only has a partial 2010s row (9 deaths through October 2011).
- The collection only includes deaths someone documented, so the real numbers are higher.

## deaths_by_country.csv

Known boxing deaths by country, 1725 to 2011. 19 rows (18 named countries plus "Other").

- Source: same document, Table 10.
- The rows add up to 1,865, the collection's total in October 2011.
- share_pct is each country's count divided by 1,865, worked out by us.
