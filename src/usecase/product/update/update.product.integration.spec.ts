import { Sequelize } from "sequelize-typescript";
import Product from "../../../domain/product/entity/product";
import ProductModel from "../../../infrastructure/product/repository/sequelize/product.model";
import ProductRepository from "../../../infrastructure/product/repository/sequelize/product.repository";
import UpdateProductUseCase from "./update.product.usecase";

describe("Integration test update product use case", () => {
  let sequelize: Sequelize;

  beforeEach(async () => {
    sequelize = new Sequelize({
      dialect: "sqlite",
      storage: ":memory:",
      logging: false,
      sync: { force: true },
    });

    await sequelize.addModels([ProductModel]);
    await sequelize.sync();
  });

  afterEach(async () => {
    await sequelize.close();
  });

  it("should update a product", async () => {
    const productRepository = new ProductRepository();
    const useCase = new UpdateProductUseCase(productRepository);

    const product = new Product("123", "Product A", 100);
    await productRepository.create(product);

    const input = {
      id: "123",
      name: "Product A Updated",
      price: 200,
    };

    const output = await useCase.execute(input);

    expect(output).toEqual({
      id: "123",
      name: "Product A Updated",
      price: 200,
    });
  });

  it("should throw an error when name is missing", async () => {
    const productRepository = new ProductRepository();
    const useCase = new UpdateProductUseCase(productRepository);

    const product = new Product("123", "Product A", 100);
    await productRepository.create(product);

    await expect(
      useCase.execute({ id: "123", name: "", price: 100 }),
    ).rejects.toThrow("Name is required");
  });

  it("should throw an error when price is invalid", async () => {
    const productRepository = new ProductRepository();
    const useCase = new UpdateProductUseCase(productRepository);

    const product = new Product("123", "Product A", 100);
    await productRepository.create(product);

    await expect(
      useCase.execute({ id: "123", name: "Product A", price: -1 }),
    ).rejects.toThrow("Price must be greater than zero");
  });
});
