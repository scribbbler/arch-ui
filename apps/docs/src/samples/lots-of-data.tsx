/* The live example on the page of Data tables. */
import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { DataTable, type DataTableColumn } from '../../../../packages/components/src/DataTable';

interface Order {
  id: number;
  name: string;
  shipping: string;
  items: number;
  day: string;
}

const columns: DataTableColumn<Order>[] = [
  { key: 'name', title: 'Customer', type: 'text', sortable: true, isRowHeader: true },
  { key: 'shipping', title: 'Shipping', type: 'category', isFilterable: true },
  { key: 'items', title: 'Items', type: 'number', sortable: true },
  { key: 'day', title: 'Day', type: 'date', sortable: true },
];

const orders: Order[] = [
  { id: 1, name: 'Ada Reed', shipping: 'Standard', items: 42, day: '2027-05-04' },
  { id: 2, name: 'Omar Haddad', shipping: 'Express', items: 18, day: '2027-05-07' },
  { id: 3, name: 'Mei Tanaka', shipping: 'Pickup', items: 9, day: '2027-05-08' },
  { id: 4, name: 'Lucia Ferri', shipping: 'Standard', items: 31, day: '2027-05-11' },
  { id: 5, name: 'Jonas Berg', shipping: 'Express', items: 60, day: '2027-05-12' },
  { id: 6, name: 'Priya Nair', shipping: 'Standard', items: 38, day: '2027-05-18' },
  { id: 7, name: 'Sam Okoro', shipping: 'Express', items: 16, day: '2027-05-21' },
];

/** The one on top: people search, sort, filter and choose rows. */
export const Orders = () => (
  <DataTable
    caption="Orders in May"
    columns={columns}
    data={orders}
    sortable
    isSearchable
    isSelectable
    defaultPageSize={5}
    getRowName={(row) => row.name}
    renderBulkActions={() => (
      <Button kind="secondary" size="xsmall">
        Print labels
      </Button>
    )}
  />
);
