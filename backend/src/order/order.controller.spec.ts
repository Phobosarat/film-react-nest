import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CreateOrderDto, OrderResponseDto } from './dto/order.dto';

describe('OrderController', () => {
  let controller: OrderController;

  const orderService = {
    create: jest.fn(),
  };

  const order: CreateOrderDto = {
    email: 'test@example.com',
    phone: '+79991234567',
    tickets: [
      {
        film: 'film-1',
        session: 'session-1',
        daytime: '2026-12-10T18:00:00.000Z',
        row: 2,
        seat: 3,
        price: 350,
      },
    ],
  };

  const orderResponse: OrderResponseDto = {
    total: 1,
    items: [
      {
        ...order.tickets[0],
        id: 'ticket-1',
      },
    ],
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: orderService,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createOrder', () => {
    it('should return the created order', async () => {
      orderService.create.mockResolvedValue(orderResponse);

      const result = await controller.createOrder(order);

      expect(result).toEqual(orderResponse);
      expect(orderService.create).toHaveBeenCalledTimes(1);
      expect(orderService.create).toHaveBeenCalledWith(order);
    });

    it('should propagate a bad request error for an empty order', async () => {
      const emptyOrder: CreateOrderDto = {
        ...order,
        tickets: [],
      };

      const error = new BadRequestException(
        'Необходимо выбрать хотя бы один билет',
      );

      orderService.create.mockRejectedValue(error);

      await expect(controller.createOrder(emptyOrder)).rejects.toBe(error);

      expect(orderService.create).toHaveBeenCalledWith(emptyOrder);
    });

    it('should propagate a conflict error for an occupied seat', async () => {
      const error = new ConflictException('Место уже занято');

      orderService.create.mockRejectedValue(error);

      await expect(controller.createOrder(order)).rejects.toBe(error);
      expect(orderService.create).toHaveBeenCalledWith(order);
    });

    it('should propagate unexpected service errors', async () => {
      const error = new Error('Failed to create order');

      orderService.create.mockRejectedValue(error);

      await expect(controller.createOrder(order)).rejects.toBe(error);
    });
  });
});
